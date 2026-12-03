const mongoose = require('mongoose');
const Session = require('../models/Session');
const ExchangeRequest = require('../models/ExchangeRequest');
const { sanitizeText } = require('../utils/sanitize');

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

// @desc    Get upcoming sessions (pending or confirmed & scheduledAt >= now)
// @route   GET /api/sessions/upcoming
// @access  Private
const getUpcomingSessions = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;

    const sessions = await populateSessionQuery(
      Session.find({
        $or: [{ teacher: currentUserId }, { learner: currentUserId }],
        status: { $in: ['pending', 'confirmed'] },
      }).sort({ scheduledAt: 1 })
    );

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: {
        sessions,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get past sessions (completed or cancelled, or scheduled in the past)
// @route   GET /api/sessions/past
// @access  Private
const getPastSessions = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;

    const sessions = await populateSessionQuery(
      Session.find({
        $or: [{ teacher: currentUserId }, { learner: currentUserId }],
        status: { $in: ['completed', 'cancelled'] },
      }).sort({ scheduledAt: -1 })
    );

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: {
        sessions,
      },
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
