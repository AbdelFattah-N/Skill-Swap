const express = require('express');
const { body, param } = require('express-validator');
const {
  getMyProfile,
  updateMyProfile,
  getUserProfile,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
  body('location')
    .optional()
    .trim(),
  body('availability')
    .optional()
    .isArray()
    .withMessage('Availability must be an array'),
  body('skillsOffered')
    .optional()
    .isArray()
    .withMessage('skillsOffered must be an array'),
  body('skillsWanted')
    .optional()
    .isArray()
    .withMessage('skillsWanted must be an array'),
];

router.get('/me', protect, getMyProfile);
router.put('/me', protect, validate(updateProfileValidation), updateMyProfile);
router.get('/:userId', protect, validate([param('userId').isMongoId().withMessage('Invalid user ID')]), getUserProfile);

module.exports = router;
