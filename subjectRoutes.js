const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [60, 'Subject name cannot exceed 60 characters'],
    },
    color: {
      type: String,
      default: '#6366f1',
      match: [/^#([0-9A-Fa-f]{3}){1,2}$/, 'Color must be a valid hex code'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    targetHoursPerWeek: {
      type: Number,
      default: 0,
      min: 0,
    },
    icon: {
      type: String,
      default: '📘',
    },
  },
  { timestamps: true }
);

SubjectSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Subject', SubjectSchema);
