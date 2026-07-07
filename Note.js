const asyncHandler = require('express-async-handler');
const Subject = require('../models/Subject');
const Task = require('../models/Task');
const StudySession = require('../models/StudySession');

// @desc    Get all subjects for logged-in user
// @route   GET /api/subjects
// @access  Private
const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: subjects.length, data: subjects });
});

// @desc    Get single subject
// @route   GET /api/subjects/:id
// @access  Private
const getSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  res.status(200).json({ success: true, data: subject });
});

// @desc    Create subject
// @route   POST /api/subjects
// @access  Private
const createSubject = asyncHandler(async (req, res) => {
  const { name, color, description, targetHoursPerWeek, icon } = req.body;

  const subject = await Subject.create({
    user: req.user._id,
    name,
    color,
    description,
    targetHoursPerWeek,
    icon,
  });

  res.status(201).json({ success: true, data: subject });
});

// @desc    Update subject
// @route   PUT /api/subjects/:id
// @access  Private
const updateSubject = asyncHandler(async (req, res) => {
  let subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }

  const { name, color, description, targetHoursPerWeek, icon } = req.body;
  if (name !== undefined) subject.name = name;
  if (color !== undefined) subject.color = color;
  if (description !== undefined) subject.description = description;
  if (targetHoursPerWeek !== undefined) subject.targetHoursPerWeek = targetHoursPerWeek;
  if (icon !== undefined) subject.icon = icon;

  subject = await subject.save();

  res.status(200).json({ success: true, data: subject });
});

// @desc    Delete subject (and cascade unlink tasks/sessions)
// @route   DELETE /api/subjects/:id
// @access  Private
const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }

  await Task.updateMany({ subject: subject._id, user: req.user._id }, { $set: { subject: null } });
  await StudySession.updateMany({ subject: subject._id, user: req.user._id }, { $set: { subject: null } });
  await subject.deleteOne();

  res.status(200).json({ success: true, message: 'Subject deleted', data: { id: req.params.id } });
});

module.exports = { getSubjects, getSubject, createSubject, updateSubject, deleteSubject };
