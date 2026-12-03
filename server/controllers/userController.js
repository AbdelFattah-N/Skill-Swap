const mongoose = require('mongoose');
const User = require('../models/User');
const Skill = require('../models/Skill');
const { sanitizeText } = require('../utils/sanitize');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// Helper to populate skills in user queries
const populateSkills = (query) => {
  return query
    .populate('skillsOffered.skill', 'name category description')
    .populate('skillsWanted.skill', 'name category description');
};

// @desc    Get current user profile (with populated skills)
// @route   GET /api/users/me
// @access  Private
const getMyProfile = async (req, res, next) => {
  try {
    const user = await populateSkills(
      User.findById(req.user._id).select('-passwordHash')
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/users/me
// @access  Private
const updateMyProfile = async (req, res, next) => {
  try {
    const {
      name,
      bio,
      location,
      availability,
      skillsOffered,
      skillsWanted,
      avatar,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update simple fields if provided (explicit whitelist, sanitized)
    if (name !== undefined) user.name = sanitizeText(name);
    if (bio !== undefined) user.bio = sanitizeText(bio);
    if (location !== undefined) user.location = sanitizeText(location);
    if (avatar !== undefined) user.avatar = sanitizeText(avatar);

    // Validate availability enum
    if (availability !== undefined) {
      const allowedAvailability = [
        'weekday-mornings',
        'weekday-evenings',
        'weekends',
      ];
      if (!Array.isArray(availability)) {
        return res.status(400).json({
          success: false,
          message: 'Availability must be an array of availability slots',
        });
      }
      for (const slot of availability) {
        if (!allowedAvailability.includes(slot)) {
          return res.status(400).json({
            success: false,
            message: `Invalid availability slot: '${slot}'. Allowed: ${allowedAvailability.join(', ')}`,
          });
        }
      }
      user.availability = availability;
    }

    // Helper to validate and clean skills array
    const validateSkillEntries = async (entries, fieldName) => {
      if (!Array.isArray(entries)) {
        throw new Error(`${fieldName} must be an array`);
      }

      const validLevels = ['beginner', 'intermediate', 'advanced'];
      const seenSkills = new Set();
      const cleanedEntries = [];

      for (const entry of entries) {
        if (!entry || !entry.skill || !entry.level) {
          throw new Error(`Each entry in ${fieldName} must contain both 'skill' (ObjectId) and 'level'`);
        }

        if (!mongoose.Types.ObjectId.isValid(entry.skill)) {
          throw new Error(`Invalid skill ID format in ${fieldName}`);
        }

        if (!validLevels.includes(entry.level)) {
          throw new Error(`Invalid proficiency level '${entry.level}' in ${fieldName}. Must be beginner, intermediate, or advanced`);
        }

        const skillIdStr = entry.skill.toString();
        if (seenSkills.has(skillIdStr)) {
          continue; // Deduplicate duplicate skill in same list
        }
        seenSkills.add(skillIdStr);

        // Verify skill exists in DB
        const skillDoc = await Skill.findById(entry.skill);
        if (!skillDoc) {
          throw new Error(`Skill with ID '${entry.skill}' does not exist in skill taxonomy`);
        }

        cleanedEntries.push({
          skill: entry.skill,
          level: entry.level,
        });
      }

      return cleanedEntries;
    };

    if (skillsOffered !== undefined) {
      user.skillsOffered = await validateSkillEntries(skillsOffered, 'skillsOffered');
    }

    if (skillsWanted !== undefined) {
      user.skillsWanted = await validateSkillEntries(skillsWanted, 'skillsWanted');
    }

    await user.save();

    const updatedUser = await populateSkills(
      User.findById(user._id).select('-passwordHash')
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    if (error.message.includes('skillsOffered') || error.message.includes('skillsWanted')) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

// @desc    Get public profile of any active user
// @route   GET /api/users/:userId
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format',
      });
    }

    const user = await populateSkills(
      User.findOne({ _id: userId, isActive: true }).select(
        '-passwordHash -email' // Keep email private on public profile
      )
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found or account is deactivated',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload or replace current user's avatar via Cloudinary
// @route   POST /api/v1/users/me/avatar
// @access  Private
const uploadMyAvatar = async (req, res, next) => {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Avatar upload service is not configured on the server',
      });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image file to upload',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'skillswap/avatars',
          resource_type: 'image',
          transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    // Clean up previous Cloudinary asset if present
    if (user.avatarPublicId) {
      try {
        await cloudinary.uploader.destroy(user.avatarPublicId);
      } catch (cleanupErr) {
        console.warn('Failed to delete old Cloudinary avatar:', cleanupErr.message);
      }
    }

    user.avatar = uploadResult.secure_url;
    user.avatarPublicId = uploadResult.public_id;
    await user.save();

    const updatedUser = await populateSkills(
      User.findById(user._id).select('-passwordHash')
    );

    res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove current user's avatar
// @route   DELETE /api/v1/users/me/avatar
// @access  Private
const deleteMyAvatar = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.avatarPublicId && isCloudinaryConfigured()) {
      try {
        await cloudinary.uploader.destroy(user.avatarPublicId);
      } catch (cleanupErr) {
        console.warn('Failed to delete Cloudinary avatar:', cleanupErr.message);
      }
    }

    user.avatar = '';
    user.avatarPublicId = '';
    await user.save();

    const updatedUser = await populateSkills(
      User.findById(user._id).select('-passwordHash')
    );

    res.status(200).json({
      success: true,
      message: 'Profile photo removed successfully',
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyAvatar,
  deleteMyAvatar,
  getUserProfile,
};
