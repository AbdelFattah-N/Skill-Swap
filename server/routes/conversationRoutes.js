const express = require('express');
const {
  getMyConversations,
  getConversationById,
} = require('../controllers/conversationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getMyConversations);
router.get('/:id', protect, getConversationById);

module.exports = router;
