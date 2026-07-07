const asyncHandler = require('express-async-handler');
const Note = require('../models/Note');

// @desc    Get all notes (supports search and subject filter)
// @route   GET /api/notes
// @access  Private
const getNotes = asyncHandler(async (req, res) => {
  const { search, subject } = req.query;
  const query = { user: req.user._id };

  if (subject) query.subject = subject;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const notes = await Note.find(query)
    .sort({ pinned: -1, updatedAt: -1 })
    .populate('subject', 'name color icon');

  res.status(200).json({ success: true, count: notes.length, data: notes });
});

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
const getNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'subject',
    'name color icon'
  );
  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }
  res.status(200).json({ success: true, data: note });
});

// @desc    Create note
// @route   POST /api/notes
// @access  Private
const createNote = asyncHandler(async (req, res) => {
  const { title, content, subject, pinned, tags } = req.body;

  const note = await Note.create({
    user: req.user._id,
    title,
    content,
    subject: subject || null,
    pinned,
    tags,
  });

  const populated = await note.populate('subject', 'name color icon');

  res.status(201).json({ success: true, data: populated });
});

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = asyncHandler(async (req, res) => {
  let note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }

  const { title, content, subject, pinned, tags } = req.body;
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  if (subject !== undefined) note.subject = subject || null;
  if (pinned !== undefined) note.pinned = pinned;
  if (tags !== undefined) note.tags = tags;

  note = await note.save();
  const populated = await note.populate('subject', 'name color icon');

  res.status(200).json({ success: true, data: populated });
});

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) {
    res.status(404);
    throw new Error('Note not found');
  }
  await note.deleteOne();
  res.status(200).json({ success: true, message: 'Note deleted', data: { id: req.params.id } });
});

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote };
