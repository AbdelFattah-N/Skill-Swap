const mongoose = require('mongoose');
const ExchangeRequest = require('../models/ExchangeRequest');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Skill = require('../models/Skill');
const { sanitizeText } = require('../utils/sanitize');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { createAndEmitNotification } = require('../services/notificationService');

// @desc    Send an exchange request to another user
// @route   POST /api/requests
// @access  Private
const sendRequest = async (req, res, next) => {
  try {
    const { receiverId, skillOffered, skillWanted, message } = req.body;
    const senderId = req.user._id;

    if (!receiverId || !skillOffered || !skillWanted) {
      return res.status(400).json({
        success: false,
        message: 'receiverId, skillOffered, and skillWanted are required',
      });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send an exchange request to yourself',
      });
    }

    // Verify receiver exists and is active
    const receiver = await User.findOne({ _id: receiverId, isActive: true });
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Target user not found or is no longer active',
      });
    }

    // Verify skills exist
    const [offeredSkillDoc, wantedSkillDoc] = await Promise.all([
      Skill.findById(skillOffered),
      Skill.findById(skillWanted),
    ]);

    if (!offeredSkillDoc || !wantedSkillDoc) {
      return res.status(404).json({
        success: false,
        message: 'One or both specified skills do not exist',
      });
    }

    // Prevent duplicate pending request (Server check alongside MongoDB partial unique index)
    const existingPending = await ExchangeRequest.findOne({
      sender: senderId,
      receiver: receiverId,
      skillOffered,
      skillWanted,
      status: 'pending',
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active pending exchange request with this user for these skills',
      });
    }

    const newRequest = await ExchangeRequest.create({
      sender: senderId,
      receiver: receiverId,
      skillOffered,
      skillWanted,
      message: message ? sanitizeText(message) : '',
      status: 'pending',
    });

    const populatedRequest = await ExchangeRequest.findById(newRequest._id)
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar')
      .populate('skillOffered', 'name category')
      .populate('skillWanted', 'name category');

    await createAndEmitNotification(req.app.get('io'), {
      recipient: receiverId,
      type: 'request_received',
      title: 'New Exchange Request',
      message: `${req.user.name} wants to swap ${offeredSkillDoc.name} for ${wantedSkillDoc.name}.`,
      link: '/requests',
      metadata: { requestId: newRequest._id },
    });

    res.status(201).json({
      success: true,
      message: 'Exchange request sent successfully',
      data: {
        request: populatedRequest,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A duplicate pending exchange request already exists',
      });
    }
    next(error);
  }
};

// @desc    Get all exchange requests sent by the current user
// @route   GET /api/v1/requests/sent
// @access  Private
const getSentRequests = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 10,
      defaultSort: { createdAt: -1 },
      allowedSortFields: ['createdAt', 'status'],
    });

    const query = { sender: req.user._id };
    if (status && ['pending', 'accepted', 'declined', 'cancelled', 'completed'].includes(status)) {
      query.status = status;
    }

    const [total, requests] = await Promise.all([
      ExchangeRequest.countDocuments(query),
      ExchangeRequest.find(query)
        .populate('receiver', 'name avatar location avgRating')
        .populate('skillOffered', 'name category')
        .populate('skillWanted', 'name category')
        .sort(sort)
        .skip(skip)
        .limit(limit),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: requests.length,
      data: {
        requests,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all exchange requests received by the current user
// @route   GET /api/v1/requests/received
// @access  Private
const getReceivedRequests = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 10,
      defaultSort: { createdAt: -1 },
      allowedSortFields: ['createdAt', 'status'],
    });

    const query = { receiver: req.user._id };
    if (status && ['pending', 'accepted', 'declined', 'cancelled', 'completed'].includes(status)) {
      query.status = status;
    }

    const [total, requests] = await Promise.all([
      ExchangeRequest.countDocuments(query),
      ExchangeRequest.find(query)
        .populate('sender', 'name avatar location avgRating bio')
        .populate('skillOffered', 'name category')
        .populate('skillWanted', 'name category')
        .sort(sort)
        .skip(skip)
        .limit(limit),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: requests.length,
      data: {
        requests,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept an exchange request (Receiver only) -> creates Conversation
// @route   PATCH /api/requests/:id/accept
// @access  Private
const acceptRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Exchange request not found',
      });
    }

    // Security guard: Only the receiver can accept
    if (!request.receiver.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the receiver of this request is authorized to accept it',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept request with status '${request.status}'`,
      });
    }

    request.status = 'accepted';
    await request.save();

    // Auto-create or find Conversation between the two users
    let conversation = await Conversation.findOne({
      participants: { $all: [request.sender, request.receiver] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [request.sender, request.receiver],
        exchangeRequest: request._id,
      });
    } else if (!conversation.exchangeRequest) {
      conversation.exchangeRequest = request._id;
      await conversation.save();
    }

    res.status(200).json({
      success: true,
      message: 'Exchange request accepted! Conversation created.',
      data: {
        request,
        conversationId: conversation._id,
      },
    });

    await createAndEmitNotification(req.app.get('io'), {
      recipient: request.sender,
      type: 'request_accepted',
      title: 'Exchange Request Accepted',
      message: `${req.user.name} accepted your skill exchange request!`,
      link: `/chat/${conversation._id}`,
      metadata: { requestId: request._id, conversationId: conversation._id },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Decline an exchange request (Receiver only)
// @route   PATCH /api/requests/:id/decline
// @access  Private
const declineRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Exchange request not found',
      });
    }

    // Security guard: Only the receiver can decline
    if (!request.receiver.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the receiver of this request is authorized to decline it',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot decline request with current status '${request.status}'`,
      });
    }

    request.status = 'declined';
    await request.save();

    await createAndEmitNotification(req.app.get('io'), {
      recipient: request.sender,
      type: 'request_declined',
      title: 'Exchange Request Declined',
      message: `${req.user.name} declined your skill exchange request.`,
      link: '/requests',
      metadata: { requestId: request._id },
    });

    res.status(200).json({
      success: true,
      message: 'Exchange request declined',
      data: {
        request,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an exchange request (Sender only)
// @route   PATCH /api/requests/:id/cancel
// @access  Private
const cancelRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Exchange request not found',
      });
    }

    // Security guard: Only the sender can cancel
    if (!request.sender.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the sender can cancel this request',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel request with current status '${request.status}'`,
      });
    }

    request.status = 'cancelled';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Exchange request cancelled',
      data: {
        request,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark an exchange as completed
// @route   PATCH /api/requests/:id/complete
// @access  Private
const completeExchange = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Exchange request not found',
      });
    }

    // Either participant can complete an accepted exchange
    const isParticipant =
      request.sender.equals(req.user._id) ||
      request.receiver.equals(req.user._id);

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this exchange request',
      });
    }

    if (request.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: `Cannot mark exchange as completed from current status '${request.status}'`,
      });
    }

    request.status = 'completed';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Exchange marked as completed',
      data: {
        request,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  declineRequest,
  cancelRequest,
  completeExchange,
};
