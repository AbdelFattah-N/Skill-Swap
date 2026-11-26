const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillOffered: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true, // Skill sender teaches
    },
    skillWanted: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true, // Skill sender wants from receiver
    },
    message: {
      type: String,
      maxlength: [300, 'Message cannot exceed 300 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'cancelled', 'completed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate pending requests for the exact same skill pair & users
exchangeRequestSchema.index(
  { sender: 1, receiver: 1, skillOffered: 1, skillWanted: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' },
  }
);

// Helpful index for fast queries by user and status
exchangeRequestSchema.index({ sender: 1, status: 1 });
exchangeRequestSchema.index({ receiver: 1, status: 1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
