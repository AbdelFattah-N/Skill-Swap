const express = require('express');
const { body, param } = require('express-validator');
const {
  createReview,
  getUserReviews,
  getSessionReview,
  getMyReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const createReviewValidation = [
  body('sessionId')
    .notEmpty()
    .withMessage('sessionId is required')
    .isMongoId()
    .withMessage('Invalid sessionId format'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
];

router.post('/', protect, validate(createReviewValidation), createReview);
router.get('/my', protect, getMyReviews);
router.get('/user/:userId', protect, getUserReviews);
router.get('/session/:sessionId', protect, getSessionReview);

module.exports = router;
