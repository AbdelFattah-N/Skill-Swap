const mongoose = require('mongoose');
const Session = require('../models/Session');
const ExchangeRequest = require('../models/ExchangeRequest');
const { sanitizeText } = require('../utils/sanitize');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { createAndEmitNotification } = require('../services/notificationService');

// Helper to populate standard session fields
const populateSessionQuery = (query) => {
  return query
    .populate('teacher', 'name email avatar location avgRating')
    .populate('learner', 'name email avatar location avgRating')
    .populate('skill', 'name category description')
    .populate('exchangeRequest', 'skillOffered skillWanted status');
};

// @desc    Book a new session
// @route   POST /api/sessions
// @access  Private
const bookSession = async (req, res, next) => {
  try {
    const { exchangeRequestId, scheduledAt, duration, notes } = req.body;
    const currentUserId = req.user._id;

    if (!exchangeRequestId || !scheduledAt || !duration) {
      return res.status(400).json({
        success: false,
        message: 'exchangeRequestId, scheduledAt, and duration are required',
      });
    }

    // Verify exchange request exists and is accepted
    const exchangeRequest = await ExchangeRequest.findById(exchangeRequestId);
    if (!exchangeRequest) {
      return res.status(404).json({
        success: false,
        message: 'Linked exchange request not found',
      });
    }

    if (exchangeRequest.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: `Cannot book sessions on an exchange with status '${exchangeRequest.status}'. It must be 'accepted'.`,
      });
    }

    // Verify caller is a participant in this exchange
    const isSender = exchangeRequest.sender.equals(currentUserId);
    const isReceiver = exchangeRequest.receiver.equals(currentUserId);

    if (!isSender && !isReceiver) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this exchange request',
      });
    }

    // Determine teacher, learner, and skill strictly based on server identity (Fix 1 rules)
    // The caller books as the teacher for what they teach in this mutual exchange
    let teacherId = currentUserId;
    let learnerId = isSender ? exchangeRequest.receiver : exchangeRequest.sender;
    let skillId = isSender ? exchangeRequest.skillOffered : exchangeRequest.skillWanted;

    const parsedDate = new Date(scheduledAt);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scheduledAt date format',
      });
    }

    const session = await Session.create({
      exchangeRequest: exchangeRequest._id,
      teacher: teacherId,
      learner: learnerId,
      skill: skillId,
      scheduledAt: parsedDate,
      duration: parseInt(duration, 10),
      notes: notes ? sanitizeText(notes) : '',
      status: 'pending',
    });

    const populated = await populateSessionQuery(Session.findById(session._id));

    // Emit real-time notification to both participants via socket
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${teacherId}`).emit('session_update', {
        sessionId: session._id,
        status: 'pending',
        session: populated,
      });
      io.to(`user:${learnerId}`).emit('session_update', {
        sessionId: session._id,
        status: 'pending',
        session: populated,
      });
    }

    await createAndEmitNotification(io, {
      recipient: learnerId,
      type: 'session_booked',
      title: 'New Session Booked',
      message: `${req.user.name} booked a ${populated.skill?.name || 'skill'} session with you.`,
      link: '/sessions',
      metadata: { sessionId: session._id },
    });

    res.status(201).json({
      success: true,
      message: 'Session booking requested successfully. Awaiting learner confirmation.',
      data: {
        session: populated,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming sessions (pending or confirmed) with filtering & pagination
// @route   GET /api/v1/sessions/upcoming
// @access  Private
const getUpcomingSessions = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;
    const { status = '', fromDate = '', toDate = '' } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 10,
      defaultSort: { scheduledAt: 1 },
      allowedSortFields: ['scheduledAt', 'createdAt', 'status'],
    });

    const query = {
      $or: [{ teacher: currentUserId }, { learner: currentUserId }],
      status:
        status && ['pending', 'confirmed'].includes(status)
          ? status
          : { $in: ['pending', 'confirmed'] },
    };

    if (fromDate || toDate) {
      query.scheduledAt = {};
      if (fromDate) query.scheduledAt.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        query.scheduledAt.$lte = end;
      }
    }

    const [total, sessions] = await Promise.all([
      Session.countDocuments(query),
      populateSessionQuery(Session.find(query).sort(sort).skip(skip).limit(limit)),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: {
        sessions,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get past sessions (completed or cancelled) with filtering & pagination
// @route   GET /api/v1/sessions/past
// @access  Private
const getPastSessions = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;
    const { status = '', fromDate = '', toDate = '' } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 10,
      defaultSort: { scheduledAt: -1 },
      allowedSortFields: ['scheduledAt', 'createdAt', 'status'],
    });

    const query = {
      $or: [{ teacher: currentUserId }, { learner: currentUserId }],
      status:
        status && ['completed', 'cancelled'].includes(status)
          ? status
          : { $in: ['completed', 'cancelled'] },
    };

    if (fromDate || toDate) {
      query.scheduledAt = {};
      if (fromDate) query.scheduledAt.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        query.scheduledAt.$lte = end;
      }
    }

    const [total, sessions] = await Promise.all([
      Session.countDocuments(query),
      populateSessionQuery(Session.find(query).sort(sort).skip(skip).limit(limit)),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: {
        sessions,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single session details
// @route   GET /api/sessions/:id
// @access  Private
const getSessionById = async (req, res, next) => {
  try {
    const session = await populateSessionQuery(Session.findById(req.params.id));

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Participant guard
    const isParticipant =
      session.teacher.equals(req.user._id) ||
      session.learner.equals(req.user._id);

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this session',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        session,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm session
// @route   PATCH /api/sessions/:id/confirm
// @access  Private (Learner only - the non-booker)
const confirmSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Security rule: Only the learner (non-booker) can confirm
    if (!session.learner.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the learner (the non-booker participant) can confirm this session',
      });
    }

    if (session.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot confirm session with status '${session.status}'`,
      });
    }

    session.status = 'confirmed';
    await session.save();

    const populated = await populateSessionQuery(Session.findById(session._id));

    // Emit socket update
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${session.teacher}`).emit('session_update', {
        sessionId: session._id,
        status: 'confirmed',
        session: populated,
      });
      io.to(`user:${session.learner}`).emit('session_update', {
        sessionId: session._id,
        status: 'confirmed',
        session: populated,
      });
    }

    await createAndEmitNotification(io, {
      recipient: session.teacher,
      type: 'session_confirmed',
      title: 'Session Confirmed',
      message: `${req.user.name} confirmed your upcoming ${populated.skill?.name || 'skill'} session.`,
      link: '/sessions',
      metadata: { sessionId: session._id },
    });

    res.status(200).json({
      success: true,
      message: 'Session confirmed successfully',
      data: {
        session: populated,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel session
// @route   PATCH /api/sessions/:id/cancel
// @access  Private (Either participant)
const cancelSession = async (req, res, next) => {
  try {
    const { cancelReason } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Security rule: Caller must be either teacher or learner
    const isTeacher = session.teacher.equals(req.user._id);
    const isLearner = session.learner.equals(req.user._id);

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this session',
      });
    }

    if (session.status === 'completed' || session.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a session that is already '${session.status}'`,
      });
    }

    session.status = 'cancelled';
    session.cancelledBy = req.user._id;
    session.cancelReason = cancelReason
      ? sanitizeText(cancelReason) || 'Cancelled by participant'
      : 'Cancelled by participant';
    await session.save();

    const populated = await populateSessionQuery(Session.findById(session._id));

    // Emit socket update
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${session.teacher}`).emit('session_update', {
        sessionId: session._id,
        status: 'cancelled',
        session: populated,
      });
      io.to(`user:${session.learner}`).emit('session_update', {
        sessionId: session._id,
        status: 'cancelled',
        session: populated,
      });
    }

    const cancelRecipient = isTeacher ? session.learner : session.teacher;
    await createAndEmitNotification(io, {
      recipient: cancelRecipient,
      type: 'session_cancelled',
      title: 'Session Cancelled',
      message: `${req.user.name} cancelled the ${populated.skill?.name || 'skill'} session.`,
      link: '/sessions',
      metadata: { sessionId: session._id },
    });

    res.status(200).json({
      success: true,
      message: 'Session cancelled successfully',
      data: {
        session: populated,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete session
// @route   PATCH /api/sessions/:id/complete
// @access  Private (Teacher only)
const completeSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Security rule: Only the teacher can complete
    if (!session.teacher.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the session teacher can mark this session as completed',
      });
    }

    if (session.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: `Cannot complete session with status '${session.status}'. Session must be 'confirmed'.`,
      });
    }

    session.status = 'completed';
    session.completedAt = Date.now();
    await session.save();

    const populated = await populateSessionQuery(Session.findById(session._id));

    // Emit socket update
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${session.teacher}`).emit('session_update', {
        sessionId: session._id,
        status: 'completed',
        session: populated,
      });
      io.to(`user:${session.learner}`).emit('session_update', {
        sessionId: session._id,
        status: 'completed',
        session: populated,
      });
    }

    await createAndEmitNotification(io, {
      recipient: session.learner,
      type: 'session_completed',
      title: 'Session Completed',
      message: `${req.user.name} marked your ${populated.skill?.name || 'skill'} session as completed. Leave a review!`,
      link: '/sessions',
      metadata: { sessionId: session._id },
    });

    res.status(200).json({
      success: true,
      message: 'Session marked as completed. Reviews are now unlocked.',
      data: {
        session: populated,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookSession,
  getUpcomingSessions,
  getPastSessions,
  getSessionById,
  confirmSession,
  cancelSession,
  completeSession,
};
