const Message = require('../../models/Message');
const Conversation = require('../../models/Conversation');
const { sanitizeText } = require('../../utils/sanitize');
const { createAndEmitNotification } = require('../../services/notificationService');

const registerChatHandlers = (io, socket) => {
  const userId = socket.data.userId;

  // 1. Join room event
  socket.on('join_room', async ({ conversationId }) => {
    try {
      if (!conversationId) return;

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return socket.emit('error', { message: 'Conversation not found' });
      }

      // Security check: Verify socket.data.userId is actually a participant
      const isParticipant = conversation.participants.some(
        (p) => p.toString() === userId.toString()
      );

      if (!isParticipant) {
        return socket.emit('error', {
          message: 'Unauthorized: you are not a participant in this conversation',
        });
      }

      socket.join(conversationId);
    } catch (err) {
      console.error('Socket join_room error:', err.message);
    }
  });

  // 2. Leave room event
  socket.on('leave_room', ({ conversationId }) => {
    if (conversationId) {
      socket.leave(conversationId);
    }
  });

  // 3. Send message event
  socket.on('send_message', async ({ conversationId, content }) => {
    try {
      const cleanContent = sanitizeText(content);
      if (!conversationId || !cleanContent) return;

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return socket.emit('error', { message: 'Conversation not found' });
      }

      // Server-side check: caller MUST be a participant
      const isParticipant = conversation.participants.some(
        (p) => p.toString() === userId.toString()
      );

      if (!isParticipant) {
        return socket.emit('error', {
          message: 'Unauthorized to send messages in this conversation',
        });
      }

      // Persist to database using server-verified userId
      const message = await Message.create({
        conversation: conversationId,
        sender: userId,
        content: cleanContent,
      });

      conversation.lastMessage = message._id;
      conversation.lastActivity = Date.now();
      await conversation.save();

      const populatedMessage = await Message.findById(message._id).populate(
        'sender',
        'name avatar'
      );

      // Broadcast to all participants in this conversation room
      io.to(conversationId).emit('receive_message', {
        message: populatedMessage,
      });

      // Notify recipient if they are not currently in this conversation room
      const recipientId = conversation.participants.find(
        (p) => p.toString() !== userId.toString()
      );
      if (recipientId) {
        const roomSockets = await io.in(conversationId).fetchSockets();
        const recipientInRoom = roomSockets.some(
          (s) => s.data.userId === recipientId.toString()
        );
        if (!recipientInRoom) {
          await createAndEmitNotification(io, {
            recipient: recipientId,
            type: 'new_message',
            title: `New Message from ${socket.data.user?.name || 'Partner'}`,
            message: cleanContent.slice(0, 120),
            link: `/chat/${conversationId}`,
            metadata: { conversationId, messageId: message._id },
          });
        }
      }
    } catch (err) {
      console.error('Socket send_message error:', err.message);
      socket.emit('error', { message: 'Failed to deliver message' });
    }
  });
};

module.exports = registerChatHandlers;
