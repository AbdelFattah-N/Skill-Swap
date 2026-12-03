const User = require('../models/User');
const Skill = require('../models/Skill');
const Category = require('../models/Category');
const ExchangeRequest = require('../models/ExchangeRequest');
const Session = require('../models/Session');
const Review = require('../models/Review');
const { recalculateUserRating } = require('./reviewController');
const { sanitizeText } = require('../utils/sanitize');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get aggregated platform statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, totalExchangeRequests, pendingRequests, completedSessions] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        ExchangeRequest.countDocuments(),
        ExchangeRequest.countDocuments({ status: 'pending' }),
        Session.countDocuments({ status: 'completed' }),
      ]);

    // Top 5 popular skills from skillsOffered
    const popularSkills = await User.aggregate([
      { $unwind: '$skillsOffered' },
      {
        $group: {
          _id: '$skillsOffered.skill',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'skills',
          localField: '_id',
          foreignField: '_id',
          as: 'skill',
        },
      },
      { $unwind: '$skill' },
      {
        $project: {
          _id: 0,
          skill: {
            _id: '$skill._id',
            name: '$skill.name',
            category: '$skill.category',
          },
          count: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalExchangeRequests,
        pendingRequests,
        completedSessions,
        popularSkills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search, filter, and pagination
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', isActive } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (isActive !== undefined && isActive !== '') {
      query.isActive = isActive === 'true';
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [total, users] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select('-passwordHash')
        .populate('skillsOffered.skill', 'name category')
        .populate('skillsWanted.skill', 'name category')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user details by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-passwordHash')
      .populate('skillsOffered.skill', 'name category')
      .populate('skillsWanted.skill', 'name category');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate a user account (admin: any non-self; moderator: regular users only)
// @route   PATCH /api/v1/admin/users/:id/deactivate
// @access  Private/Admin,Moderator
const deactivateUser = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id).select('-passwordHash');
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (targetUser._id.equals(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account',
      });
    }

    if (req.user.role === 'moderator' && targetUser.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Moderators can only deactivate regular user accounts',
      });
    }

    targetUser.isActive = false;
    await targetUser.save();

    res.status(200).json({
      success: true,
      message: 'User account deactivated successfully',
      data: targetUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate a user account (admin: any; moderator: regular users only)
// @route   PATCH /api/v1/admin/users/:id/activate
// @access  Private/Admin,Moderator
const activateUser = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id).select('-passwordHash');
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (req.user.role === 'moderator' && targetUser.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Moderators can only activate regular user accounts',
      });
    }

    targetUser.isActive = true;
    await targetUser.save();

    res.status(200).json({
      success: true,
      message: 'User account activated successfully',
      data: targetUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user role (user/moderator/admin)
// @route   PATCH /api/v1/admin/users/:id/role
// @access  Private/Admin
const changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['user', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Role must be 'user', 'moderator', or 'admin'",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: `User role updated to ${role} successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all skills with usage counts
// @route   GET /api/admin/skills
// @access  Private/Admin
const getAdminSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find().sort({ category: 1, name: 1 });

    // Aggregate usage across users
    const offeredCounts = await User.aggregate([
      { $unwind: '$skillsOffered' },
      { $group: { _id: '$skillsOffered.skill', count: { $sum: 1 } } },
    ]);

    const wantedCounts = await User.aggregate([
      { $unwind: '$skillsWanted' },
      { $group: { _id: '$skillsWanted.skill', count: { $sum: 1 } } },
    ]);

    const usageMap = {};
    offeredCounts.forEach((c) => {
      if (c._id) {
        usageMap[c._id.toString()] = (usageMap[c._id.toString()] || 0) + c.count;
      }
    });

    wantedCounts.forEach((c) => {
      if (c._id) {
        usageMap[c._id.toString()] = (usageMap[c._id.toString()] || 0) + c.count;
      }
    });

    const enrichedSkills = skills.map((s) => ({
      ...s.toObject(),
      usageCount: usageMap[s._id.toString()] || 0,
    }));

    res.status(200).json({
      success: true,
      count: enrichedSkills.length,
      data: enrichedSkills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new skill
// @route   POST /api/admin/skills
// @access  Private/Admin
const createSkill = async (req, res, next) => {
  try {
    const { name, category, description } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Skill name and category are required',
      });
    }

    // Check case-insensitive duplicate
    const existing = await Skill.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `A skill named '${name.trim()}' already exists`,
      });
    }

    // Validate category exists in Category collection
    const categoryDoc = await Category.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i') },
    });

    if (!categoryDoc) {
      return res.status(400).json({
        success: false,
        message: `Category '${category.trim()}' does not exist. Please create it first.`,
      });
    }

    const skill = await Skill.create({
      name: sanitizeText(name),
      category: categoryDoc.name,
      description: description ? sanitizeText(description) : '',
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a skill
// @route   PUT /api/admin/skills/:id
// @access  Private/Admin
const updateSkill = async (req, res, next) => {
  try {
    const { name, category, description } = req.body;

    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    if (name) {
      const existing = await Skill.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Another skill named '${name.trim()}' already exists`,
        });
      }
      skill.name = sanitizeText(name);
    }

    if (category) {
      const categoryDoc = await Category.findOne({
        name: { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i') },
      });
      if (!categoryDoc) {
        return res.status(400).json({
          success: false,
          message: `Category '${category.trim()}' does not exist. Please create it first.`,
        });
      }
      skill.category = categoryDoc.name;
    }

    if (description !== undefined) {
      skill.description = sanitizeText(description);
    }

    await skill.save();

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a skill (block if used by any user profile)
// @route   DELETE /api/admin/skills/:id
// @access  Private/Admin
const deleteSkill = async (req, res, next) => {
  try {
    const skillId = req.params.id;

    const skill = await Skill.findById(skillId);
    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    // Gate: Check if in active user profiles
    const inUseCount = await User.countDocuments({
      $or: [
        { 'skillsOffered.skill': skillId },
        { 'skillsWanted.skill': skillId },
      ],
    });

    if (inUseCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete skill '${skill.name}' because it is in use by ${inUseCount} user profile(s).`,
      });
    }

    await Skill.findByIdAndDelete(skillId);

    res.status(200).json({
      success: true,
      message: `Skill '${skill.name}' deleted successfully`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all reviews for moderation
// @route   GET /api/v1/admin/reviews
// @access  Private/Admin,Moderator
const getAdminReviews = async (req, res, next) => {
  try {
    const { rating, isHidden } = req.query;
    const query = {};

    if (rating !== undefined && rating !== '') {
      query.rating = Number(rating);
    }

    if (isHidden !== undefined && isHidden !== '') {
      query.isHidden = isHidden === 'true';
    }

    const reviews = await Review.find(query)
      .populate('reviewer', 'name email avatar')
      .populate('reviewee', 'name email avatar')
      .populate({
        path: 'session',
        select: 'skill scheduledAt',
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

// @desc    Hide or unhide a review (excludes hidden reviews from public lists & avgRating)
// @route   PATCH /api/v1/admin/reviews/:id/visibility
// @access  Private/Admin,Moderator
const toggleReviewVisibility = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    const nextHidden =
      typeof req.body.isHidden === 'boolean' ? req.body.isHidden : !review.isHidden;

    review.isHidden = nextHidden;
    await review.save();

    await recalculateUserRating(review.reviewee);

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name email avatar')
      .populate('reviewee', 'name email avatar')
      .populate({
        path: 'session',
        select: 'skill scheduledAt',
        populate: { path: 'skill', select: 'name category' },
      });

    res.status(200).json({
      success: true,
      message: nextHidden ? 'Review hidden from public profiles' : 'Review restored to public profiles',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  getUserById,
  deactivateUser,
  activateUser,
  changeUserRole,
  getAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  getAdminReviews,
  toggleReviewVisibility,
};
