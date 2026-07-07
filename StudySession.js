const asyncHandler = require('express-async-handler');
const StudySession = require('../models/StudySession');
const { getDayRange, getWeekRange, getMonthRange } = require('../utils/dateHelpers');

// @desc    Get all study sessions (optionally filtered by range/subject)
// @route   GET /api/sessions
// @access  Private
const getSessions = asyncHandler(async (req, res) => {
  const { subject, from, to, range } = req.query;
  const query = { user: req.user._id };

  if (subject) query.subject = subject;

  if (range === 'today') {
    const { start, end } = getDayRange();
    query.date = { $gte: start, $lte: end };
  } else if (range === 'week') {
    const { start, end } = getWeekRange();
    query.date = { $gte: start, $lte: end };
  } else if (range === 'month') {
    const { start, end } = getMonthRange();
    query.date = { $gte: start, $lte: end };
  } else if (from || to) {
    query.date = {};
    if (from) query.date.$gte = new Date(from);
    if (to) query.date.$lte = new Date(to);
  }

  const sessions = await StudySession.find(query)
    .sort({ date: -1 })
    .populate('subject', 'name color icon')
    .populate('task', 'title');

  res.status(200).json({ success: true, count: sessions.length, data: sessions });
});

// @desc    Get single session
// @route   GET /api/sessions/:id
// @access  Private
const getSession = asyncHandler(async (req, res) => {
  const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id })
    .populate('subject', 'name color icon')
    .populate('task', 'title');
  if (!session) {
    res.status(404);
    throw new Error('Study session not found');
  }
  res.status(200).json({ success: true, data: session });
});

// @desc    Log a study session
// @route   POST /api/sessions
// @access  Private
const createSession = asyncHandler(async (req, res) => {
  const { subject, task, durationMinutes, date, notes, mode } = req.body;

  const session = await StudySession.create({
    user: req.user._id,
    subject: subject || null,
    task: task || null,
    durationMinutes,
    date: date || Date.now(),
    notes,
    mode,
  });

  const populated = await session.populate('subject', 'name color icon');

  res.status(201).json({ success: true, data: populated });
});

// @desc    Update a study session
// @route   PUT /api/sessions/:id
// @access  Private
const updateSession = asyncHandler(async (req, res) => {
  let session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) {
    res.status(404);
    throw new Error('Study session not found');
  }

  const { subject, task, durationMinutes, date, notes, mode } = req.body;
  if (subject !== undefined) session.subject = subject || null;
  if (task !== undefined) session.task = task || null;
  if (durationMinutes !== undefined) session.durationMinutes = durationMinutes;
  if (date !== undefined) session.date = date;
  if (notes !== undefined) session.notes = notes;
  if (mode !== undefined) session.mode = mode;

  session = await session.save();
  const populated = await session.populate('subject', 'name color icon');

  res.status(200).json({ success: true, data: populated });
});

// @desc    Delete a study session
// @route   DELETE /api/sessions/:id
// @access  Private
const deleteSession = asyncHandler(async (req, res) => {
  const session = await StudySession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) {
    res.status(404);
    throw new Error('Study session not found');
  }
  await session.deleteOne();
  res.status(200).json({ success: true, message: 'Session deleted', data: { id: req.params.id } });
});

module.exports = { getSessions, getSession, createSession, updateSession, deleteSession };
