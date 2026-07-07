const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { name, institution, studyGoalHoursPerWeek, avatarColor, theme, email } = req.body;

  if (email && email !== user.email) {
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400);
      throw new Error('Email is already in use');
    }
    user.email = email;
  }

  if (name !== undefined) user.name = name;
  if (institution !== undefined) user.institution = institution;
  if (studyGoalHoursPerWeek !== undefined) user.studyGoalHoursPerWeek = studyGoalHoursPerWeek;
  if (avatarColor !== undefined) user.avatarColor = avatarColor;
  if (theme !== undefined) user.theme = theme;

  const updated = await user.save();

  res.status(200).json({ success: true, data: updated });
});

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password updated successfully' });
});

module.exports = { updateProfile, changePassword };
