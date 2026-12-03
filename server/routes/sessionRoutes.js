const express = require('express');
const { body, param } = require('express-validator');
const {
  bookSession,
  getUpcomingSessions,
  getPastSessions,
  getSessionById,
  confirmSession,
  cancelSession,
  completeSession,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const bookSessionValidation = [
  body('exchangeRequestId')
    .notEmpty()
    .withMessage('exchangeRequestId is required')
    .isMongoId()
    .withMessage('Invalid exchangeRequestId format'),
  body('scheduledAt')
    .notEmpty()
    .withMessage('scheduledAt date and time is required')
    .isISO8601()
    .withMessage('scheduledAt must be a valid ISO date'),
  body('duration')
    .notEmpty()
    .withMessage('duration is required')
    .isInt({ min: 15, max: 480 })
    .withMessage('duration must be between 15 and 480 minutes'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

router.post('/', protect, validate(bookSessionValidation), bookSession);
router.get('/upcoming', protect, getUpcomingSessions);
router.get('/past', protect, getPastSessions);
const sessionIdValidation = [param('id').isMongoId().withMessage('Invalid session ID')];
const cancelSessionValidation = [
  param('id').isMongoId().withMessage('Invalid session ID'),
  body('cancelReason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Cancel reason cannot exceed 500 characters'),
];

router.get('/:id', protect, validate(sessionIdValidation), getSessionById);

router.patch('/:id/confirm', protect, validate(sessionIdValidation), confirmSession);
router.patch('/:id/cancel', protect, validate(cancelSessionValidation), cancelSession);
router.patch('/:id/complete', protect, validate(sessionIdValidation), completeSession);

module.exports = router;
