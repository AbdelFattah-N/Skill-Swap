const User = require('../models/User');
const Skill = require('../models/Skill');
const Category = require('../models/Category');
const ExchangeRequest = require('../models/ExchangeRequest');
const Session = require('../models/Session');
const Review = require('../models/Review');
const { recalculateUserRating } = require('./reviewController');
const { sanitizeText } = require('../utils/sanitize');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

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

// @desc    Get all users with search, filter, sort, and pagination
// @route   GET /api/v1/admin/users
// @access  Private/Admin,Moderator
const getAllUsers = async (req, res, next) => {
  try {
    const { search = '', isActive, role } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 15,
      defaultSort: { createdAt: -1 },
      allowedSortFields: ['createdAt', 'name', 'email', 'role', 'avgRating'],
    });

    const query = {};

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (isActive !== undefined && isActive !== '') {
      query.isActive = isActive === 'true';
    }

    if (role && ['user', 'moderator', 'admin'].includes(role)) {
      query.role = role;
    }

    const [total, users] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select('-passwordHash')
        .populate('skillsOffered.skill', 'name category')
        .populate('skillsWanted.skill', 'name category')
        .sort(sort)
        .skip(skip)
        .limit(limit),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination,
      },
      pagination,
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

// @desc    List all skills with usage counts, search, category filter, and pagination
// @route   GET /api/v1/admin/skills
// @access  Private/Admin,Moderator
const getAdminSkills = async (req, res, next) => {
  try {
    const { search = '', category = '' } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 10,
      defaultSort: { category: 1, name: 1 },
      allowedSortFields: ['name', 'category', 'createdAt'],
    });

    const query = {};
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (category && category.trim()) {
      query.category = { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i') };
    }

    const [total, skills] = await Promise.all([
      Skill.countDocuments(query),
      Skill.find(query).sort(sort).skip(skip).limit(limit),
    ]);

    const skillIds = skills.map((s) => s._id);

    // Aggregate usage across users for this page of skills
    const [offeredCounts, wantedCounts] = await Promise.all([
      User.aggregate([
        { $unwind: '$skillsOffered' },
        { $match: { 'skillsOffered.skill': { $in: skillIds } } },
        { $group: { _id: '$skillsOffered.skill', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $unwind: '$skillsWanted' },
        { $match: { 'skillsWanted.skill': { $in: skillIds } } },
        { $group: { _id: '$skillsWanted.skill', count: { $sum: 1 } } },
      ]),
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

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: enrichedSkills.length,
      data: enrichedSkills,
      pagination,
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

// @desc    List all reviews for moderation (paginated)
// @route   GET /api/v1/admin/reviews
// @access  Private/Admin,Moderator
const getAdminReviews = async (req, res, next) => {
  try {
    const { rating, isHidden } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 15,
      defaultSort: { createdAt: -1 },
      allowedSortFields: ['createdAt', 'rating'],
    });
    const query = {};

    if (rating !== undefined && rating !== '') {
      query.rating = Number(rating);
    }

    if (isHidden !== undefined && isHidden !== '') {
      query.isHidden = isHidden === 'true';
    }

    const [total, reviews] = await Promise.all([
      Review.countDocuments(query),
      Review.find(query)
        .populate('reviewer', 'name email avatar')
        .populate('reviewee', 'name email avatar')
        .populate({
          path: 'session',
          select: 'skill scheduledAt',
          populate: { path: 'skill', select: 'name category' },
        })
        .sort(sort)
        .skip(skip)
        .limit(limit),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
      pagination,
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

// @desc    Get new users over time (last 7, 30, or 90 days)
// @route   GET /api/v1/admin/stats/users-over-time?days=30
// @access  Private/Admin,Moderator
const getUsersOverTime = async (req, res, next) => {
  try {
    const rawDays = parseInt(req.query.days, 10);
    const days = [7, 30, 90].includes(rawDays) ? rawDays : 30;

    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

    const aggregated = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const countMap = {};
    aggregated.forEach((item) => {
      countMap[item._id] = item.count;
    });

    const series = [];
    for (let i = 0; i < days; i += 1) {
      const d = new Date(startDate);
      d.setUTCDate(startDate.getUTCDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      series.push({
        date: dateStr,
        count: countMap[dateStr] || 0,
      });
    }

    res.status(200).json({
      success: true,
      data: series,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get session counts grouped by status
// @route   GET /api/v1/admin/stats/sessions-by-status
// @access  Private/Admin,Moderator
const getSessionsByStatus = async (req, res, next) => {
  try {
    const aggregated = await Session.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const statusOrder = ['pending', 'confirmed', 'completed', 'cancelled'];
    const countMap = {};
    aggregated.forEach((item) => {
      if (item._id) {
        countMap[item._id] = item.count;
      }
    });

    const data = statusOrder
      .map((status) => ({ status, count: countMap[status] || 0 }))
      .filter((item) => item.count > 0);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skill counts grouped by category
// @route   GET /api/v1/admin/stats/skills-by-category
// @access  Private/Admin,Moderator
const getSkillsByCategory = async (req, res, next) => {
  try {
    const aggregated = await Skill.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]);

    const data = aggregated.map((item) => ({
      category: item._id || 'Uncategorized',
      count: item.count,
    }));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getUsersOverTime,
  getSessionsByStatus,
  getSkillsByCategory,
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
