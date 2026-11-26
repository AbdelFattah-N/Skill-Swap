const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const registerChatHandlers = require('./handlers/chatHandler');

const initSocket = (httpServer, clientUrl) => {
  const io = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      credentials: true,
    },
  });

  // Authentication Middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'fallback_secret'
      );

      const user = await User.findById(decoded.id).select('_id name role isActive');
      if (!user || !user.isActive) {
        return next(new Error('Authentication error: Invalid or deactivated user'));
      }

      // Store verified user ID securely on socket object
      socket.data.userId = user._id.toString();
      socket.data.user = user;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;

    // Join personal notification/event room: user:<userId>
    socket.join(`user:${userId}`);

    // Register modular chat event handlers
    registerChatHandlers(io, socket);

    socket.on('disconnect', () => {
      // Clean up automatically handled by socket.io rooms
    });
  });

  return io;
};

module.exports = initSocket;
