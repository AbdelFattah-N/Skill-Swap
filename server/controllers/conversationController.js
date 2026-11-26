const Conversation = require('../models/Conversation');

// @desc    Get all conversations for the current logged in user
// @route   GET /api/conversations
// @access  Private
const getMyConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'name avatar location')
      .populate('exchangeRequest', 'skillOffered skillWanted status')
      .populate('lastMessage')
      .sort({ lastActivity: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: {
        conversations,
      },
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
