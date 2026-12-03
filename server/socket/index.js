const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const registerChatHandlers = require('./handlers/chatHandler');

const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  });

  return cookies;
};

const initSocket = (httpServer, corsOrigin) => {
  const io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  });

  // Authentication Middleware for Socket.io (HTTP-only cookie or short-lived socket-token fallback)
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = cookies.accessToken || socket.handshake.auth?.token;

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, env.JWT_SECRET);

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
