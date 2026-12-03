const Review = require('../models/Review');
const Session = require('../models/Session');
const User = require('../models/User');
const { sanitizeText } = require('../utils/sanitize');

// Helper to recalculate user rating metrics (excludes hidden reviews)
const recalculateUserRating = async (userId) => {
  const stats = await Review.aggregate([
    { $match: { reviewee: userId, isHidden: { $ne: true } } },
    {
      $group: {
        _id: '$reviewee',
        totalReviews: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    const totalReviews = stats[0].totalReviews;
    const avgRating = Math.round(stats[0].avgRating * 10) / 10;
    await User.findByIdAndUpdate(userId, { totalReviews, avgRating });
    return { totalReviews, avgRating };
  } else {
    await User.findByIdAndUpdate(userId, { totalReviews: 0, avgRating: 0 });
    return { totalReviews: 0, avgRating: 0 };
  }
};

// @desc    Create a review for a completed session
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { sessionId, rating, comment } = req.body;
    const currentUserId = req.user._id;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId is required',
      });
    }

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer or number between 1 and 5',
      });
    }

    // Verify session exists
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Gate 1: Session must be completed
    if (session.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: `Reviews can only be submitted for completed sessions. Current status: ${session.status}`,
      });
    }

    // Gate 2: Caller must be a participant (teacher or learner)
    const isTeacher = session.teacher.equals(currentUserId);
    const isLearner = session.learner.equals(currentUserId);

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this session',
      });
    }

    // Gate 3: Check for duplicate review by same reviewer for this session
    const existingReview = await Review.findOne({
      reviewer: currentUserId,
      session: sessionId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a review for this session',
      });
    }

    // Determine reviewee (the other participant)
    const revieweeId = isTeacher ? session.learner : session.teacher;

    const review = await Review.create({
      reviewer: currentUserId,
      reviewee: revieweeId,
      session: sessionId,
      rating: numRating,
      comment: comment ? sanitizeText(comment) : '',
    });

    // Recalculate reviewee rating stats
    await recalculateUserRating(revieweeId);

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name avatar location')
      .populate('reviewee', 'name avatar location')
      .populate({
        path: 'session',
        select: 'skill scheduledAt duration',
        populate: { path: 'skill', select: 'name category' },
      });

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a review for this session',
      });
    }
    next(error);
  }
};

// @desc    Get all reviews received by a user
// @route   GET /api/reviews/user/:userId
// @access  Private
const getUserReviews = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const reviews = await Review.find({ reviewee: userId, isHidden: { $ne: true } })
      .populate('reviewer', 'name avatar location')
      .populate({
        path: 'session',
        select: 'skill scheduledAt duration',
        populate: { path: 'skill', select: 'name category' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get review submitted by current user for a session
// @route   GET /api/reviews/session/:sessionId
// @access  Private
const getSessionReview = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const currentUserId = req.user._id;

    const review = await Review.findOne({
      session: sessionId,
      reviewer: currentUserId,
    }).populate('reviewer', 'name avatar location');

    res.status(200).json({
      success: true,
      data: review || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews authored by current user
// @route   GET /api/reviews/my
// @access  Private
const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewer: req.user._id });
    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recalculateUserRating,
  createReview,
  getUserReviews,
  getSessionReview,
  getMyReviews,
};
