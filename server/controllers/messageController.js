const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { sanitizeText } = require('../utils/sanitize');

// @desc    Get paginated message history for a conversation
// @route   GET /api/messages/:conversationId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    // Security guard: User must be a participant
    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this conversation',
      });
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: {
        messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message via REST fallback
// @route   POST /api/messages/:conversationId
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;

    const cleanContent = sanitizeText(content);
    if (!cleanContent) {
      return res.status(400).json({
        success: false,
        message: 'Message content cannot be empty',
      });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    // Security guard: User must be a participant
    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this conversation',
      });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      content: cleanContent,
    });

    // Update conversation lastMessage & lastActivity
    conversation.lastMessage = message._id;
    conversation.lastActivity = Date.now();
    await conversation.save();

    const populatedMessage = await Message.findById(message._id).populate(
      'sender',
      'name avatar'
    );

    res.status(201).json({
      success: true,
      data: {
        message: populatedMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
