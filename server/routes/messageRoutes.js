const express = require('express');
const { body } = require('express-validator');
const {
  getMessages,
  sendMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const sendMessageValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Message content cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Message cannot exceed 2000 characters'),
];

router.get('/:conversationId', protect, getMessages);
router.post(
  '/:conversationId',
  protect,
  validate(sendMessageValidation),
  sendMessage
);

module.exports = router;
