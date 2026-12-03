const Notification = require('../models/Notification');

/**
 * Create a persistent notification and emit it over Socket.IO to user:<recipientId>.
 * Never throws so primary business actions are never blocked by notification delivery.
 */
const createAndEmitNotification = async (
  io,
  { recipient, type, title, message, link = '', metadata = {} }
) => {
  try {
    if (!recipient) return null;

    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
      metadata,
    });

    if (io) {
      io.to(`user:${recipient.toString()}`).emit('new_notification', {
        notification,
      });
    }

    return notification;
  } catch (err) {
    console.error('Notification delivery error:', err.message);
    return null;
  }
};

module.exports = {
  createAndEmitNotification,
};
