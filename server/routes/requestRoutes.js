const express = require('express');
const { body } = require('express-validator');
const {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  declineRequest,
  cancelRequest,
  completeExchange,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const sendRequestValidation = [
  body('receiverId')
    .notEmpty()
    .withMessage('receiverId is required')
    .isMongoId()
    .withMessage('Invalid receiver ID format'),
  body('skillOffered')
    .notEmpty()
    .withMessage('skillOffered is required')
    .isMongoId()
    .withMessage('Invalid skillOffered ID format'),
  body('skillWanted')
    .notEmpty()
    .withMessage('skillWanted is required')
    .isMongoId()
    .withMessage('Invalid skillWanted ID format'),
  body('message')
    .optional()
    .isLength({ max: 300 })
    .withMessage('Message cannot exceed 300 characters'),
];

router.post('/', protect, validate(sendRequestValidation), sendRequest);
router.get('/sent', protect, getSentRequests);
router.get('/received', protect, getReceivedRequests);

router.patch('/:id/accept', protect, acceptRequest);
router.patch('/:id/decline', protect, declineRequest);
router.patch('/:id/cancel', protect, cancelRequest);
router.patch('/:id/complete', protect, completeExchange);

module.exports = router;
