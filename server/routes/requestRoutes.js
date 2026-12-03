const express = require('express');
const { body, param } = require('express-validator');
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

const idValidation = [param('id').isMongoId().withMessage('Invalid request ID')];

router.patch('/:id/accept', protect, validate(idValidation), acceptRequest);
router.patch('/:id/decline', protect, validate(idValidation), declineRequest);
router.patch('/:id/cancel', protect, validate(idValidation), cancelRequest);
router.patch('/:id/complete', protect, validate(idValidation), completeExchange);

module.exports = router;
