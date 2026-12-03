const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const { calculateMatchScore } = require('../utils/matchingAlgorithm');

// @desc    Get compatible skill exchange matches for logged-in user
// @route   GET /api/matches
// @access  Private
const getMatches = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const minScore = parseInt(req.query.minScore, 10) || 0;
    const { skill, category, availability } = req.query;

    // 1. Fetch current user with populated skills
    const currentUser = await User.findById(req.user._id)
      .populate('skillsOffered.skill', 'name category description')
      .populate('skillsWanted.skill', 'name category description');

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'Current user profile not found',
      });
    }

    // 2. Find all pending or accepted requests involving current user to exclude those users
    const existingRequests = await ExchangeRequest.find({
      $or: [{ sender: currentUser._id }, { receiver: currentUser._id }],
      status: { $in: ['pending', 'accepted'] },
    }).select('sender receiver');

    const excludedUserIds = new Set();
    excludedUserIds.add(currentUser._id.toString()); // Exclude self

    for (const reqItem of existingRequests) {
      if (reqItem.sender) excludedUserIds.add(reqItem.sender.toString());
      if (reqItem.receiver) excludedUserIds.add(reqItem.receiver.toString());
    }

    // 3. Query potential active candidates
    const candidateQuery = {
      _id: { $nin: Array.from(excludedUserIds) },
      isActive: true,
      role: 'user', // Match with fellow users, not admins
    };

    // Filter by specific skill or category if requested
    if (skill) {
      candidateQuery.$or = [
        { 'skillsOffered.skill': skill },
        { 'skillsWanted.skill': skill },
      ];
    } else if (category) {
      const categorySkills = await Skill.find({
        category: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      }).select('_id');
      const skillIds = categorySkills.map((s) => s._id);
      candidateQuery.$or = [
        { 'skillsOffered.skill': { $in: skillIds } },
        { 'skillsWanted.skill': { $in: skillIds } },
      ];
    }

    // Filter by availability if requested
    if (availability) {
      candidateQuery.availability = availability;
    }

    const candidates = await User.find(candidateQuery)
      .select('-passwordHash')
      .populate('skillsOffered.skill', 'name category description')
      .populate('skillsWanted.skill', 'name category description');

    // 4. Score each candidate through the matching engine
    const matchedResults = [];

    for (const candidate of candidates) {
      const matchData = calculateMatchScore(currentUser, candidate);
      if (matchData && matchData.compatibilityScore >= minScore) {
        matchedResults.push({
          user: {
            _id: candidate._id,
            name: candidate.name,
            avatar: candidate.avatar,
            bio: candidate.bio,
            location: candidate.location,
            availability: candidate.availability,
            avgRating: candidate.avgRating,
            totalReviews: candidate.totalReviews,
          },
          compatibilityScore: matchData.compatibilityScore,
          matchReasons: matchData.matchReasons,
          sharedOffered: matchData.sharedOffered,
          sharedWanted: matchData.sharedWanted,
        });
      }
    }

    // Sort by compatibilityScore descending
    matchedResults.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    // Apply pagination in-memory for scored results
    const totalMatches = matchedResults.length;
    const startIndex = (page - 1) * limit;
    const paginatedResults = matchedResults.slice(startIndex, startIndex + limit);

    res.status(200).json({
      success: true,
      count: paginatedResults.length,
      total: totalMatches,
      page,
      pages: Math.ceil(totalMatches / limit) || 1,
      data: {
        matches: paginatedResults,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatches,
};
