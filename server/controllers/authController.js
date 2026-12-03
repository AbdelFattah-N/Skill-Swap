const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const generateToken = require('../utils/generateToken');
const { sanitizeText } = require('../utils/sanitize');

const parseExpireMs = (expireStr) => {
  const match = /^(\d+)([dhm])$/.exec(String(expireStr || '7d').trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const val = Number(match[1]);
  const unit = match[2];
  if (unit === 'd') return val * 24 * 60 * 60 * 1000;
  if (unit === 'h') return val * 60 * 60 * 1000;
  return val * 60 * 1000;
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAMESITE,
  maxAge: parseExpireMs(env.JWT_EXPIRE),
  path: '/',
});

const sanitizeUserPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  location: user.location,
  availability: user.availability,
  skillsOffered: user.skillsOffered,
  skillsWanted: user.skillsWanted,
  avgRating: user.avgRating,
  totalReviews: user.totalReviews,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email address',
      });
    }

    // Hash password with bcrypt (minimum 10 salt rounds)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: sanitizeText(name),
      email: email.toLowerCase(),
      passwordHash,
      role: 'user', // Always default to user for security
    });

    const token = generateToken(user._id, user.role);
    res.cookie('accessToken', token, getCookieOptions());

    res.status(201).json({
      success: true,
      data: {
        user: sanitizeUserPayload(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & set HTTP-only cookie
// @route   POST /api/v1/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user._id, user.role);
    res.cookie('accessToken', token, getCookieOptions());

    res.status(200).json({
      success: true,
      data: {
        user: sanitizeUserPayload(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user & clear HTTP-only cookie
// @route   POST /api/v1/auth/logout
// @access  Public
const logoutUser = async (req, res) => {
  res.clearCookie('accessToken', {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAMESITE,
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

// @desc    Get current logged in user (returns user: null when unauthenticated)
// @route   GET /api/v1/auth/me
// @access  Public
const getMe = async (req, res) => {
  res.set('Cache-Control', 'no-store');

  const token = req.cookies?.accessToken;
  if (!token) {
    return res.status(200).json({
      success: true,
      data: {
        user: null,
      },
    });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user || !user.isActive) {
      res.clearCookie('accessToken', {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAMESITE,
        path: '/',
      });
      return res.status(200).json({
        success: true,
        data: {
          user: null,
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch {
    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: env.COOKIE_SECURE,
      sameSite: env.COOKIE_SAMESITE,
      path: '/',
    });
    return res.status(200).json({
      success: true,
      data: {
        user: null,
      },
    });
  }
};

// @desc    Issue short-lived Socket.IO fallback token for cross-origin handshakes
// @route   GET /api/v1/auth/socket-token
// @access  Private
const getSocketToken = async (req, res, next) => {
  try {
    const socketToken = jwt.sign(
      { id: req.user._id, role: req.user.role, purpose: 'socket' },
      env.JWT_SECRET,
      { expiresIn: '60s' }
    );

    res.status(200).json({
      success: true,
      data: {
        socketToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
  getSocketToken,
};
