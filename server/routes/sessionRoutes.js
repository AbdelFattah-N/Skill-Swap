const express = require('express');
const { body } = require('express-validator');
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
router.get('/:id', protect, getSessionById);

router.patch('/:id/confirm', protect, confirmSession);
router.patch('/:id/cancel', protect, cancelSession);
router.patch('/:id/complete', protect, completeSession);

module.exports = router;
