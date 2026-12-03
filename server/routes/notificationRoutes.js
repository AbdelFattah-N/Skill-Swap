const express = require('express');
const { param } = require('express-validator');
const {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const idValidation = [param('id').isMongoId().withMessage('Invalid notification ID')];

router.use(protect);

router.get('/', getMyNotifications);
router.patch('/read-all', markAllNotificationsRead);
router.patch('/:id/read', validate(idValidation), markNotificationRead);
router.delete('/:id', validate(idValidation), deleteNotification);

module.exports = router;
