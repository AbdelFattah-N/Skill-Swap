const Conversation = require('../models/Conversation');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

// @desc    Get all conversations for the current logged in user (paginated)
// @route   GET /api/v1/conversations
// @access  Private
const getMyConversations = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 20,
      defaultSort: { lastActivity: -1 },
      allowedSortFields: ['lastActivity', 'createdAt'],
    });
    const query = { participants: req.user._id };

    const [total, conversations] = await Promise.all([
      Conversation.countDocuments(query),
      Conversation.find(query)
        .populate('participants', 'name avatar location')
        .populate('exchangeRequest', 'skillOffered skillWanted status')
        .populate('lastMessage')
        .sort(sort)
        .skip(skip)
        .limit(limit),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: {
        conversations,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single conversation details (participant check)
// @route   GET /api/conversations/:id
// @access  Private
const getConversationById = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id)
      .populate('participants', 'name avatar location avgRating')
      .populate({
        path: 'exchangeRequest',
        populate: [
          { path: 'skillOffered', select: 'name category' },
          { path: 'skillWanted', select: 'name category' },
        ],
      })
      .populate('lastMessage');

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    // Security guard: user must be one of the 2 participants
    const isParticipant = conversation.participants.some(
      (p) => (p._id || p).toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this conversation',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        conversation,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyConversations,
  getConversationById,
};
