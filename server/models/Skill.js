const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a skill name'],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide a skill category'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

skillSchema.index({ category: 1 });

module.exports = mongoose.model('Skill', skillSchema);
