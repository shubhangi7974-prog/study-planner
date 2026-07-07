const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const Subject = require('../models/Subject');
const StudySession = require('../models/StudySession');
const { getDayRange, getWeekRange, lastNDays } = require('../utils/dateHelpers');

// @desc    Get aggregated dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private
const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start: todayStart, end: todayEnd } = getDayRange();
  const { start: weekStart, end: weekEnd } = getWeekRange();

  const [
    todaysTasks,
    upcomingDeadlines,
    completedTasksCount,
    totalTasksCount,
    weekSessions,
    subjects,
    overdueCount,
  ] = await Promise.all([
    Task.find({
      user: userId,
      dueDate: { $gte: todayStart, $lte: todayEnd },
    })
      .sort({ priority: -1 })
      .populate('subject', 'name color icon'),

    Task.find({
      user: userId,
      status: { $ne: 'completed' },
      dueDate: { $gt: todayEnd },
    })
      .sort({ dueDate: 1 })
      .limit(5)
      .populate('subject', 'name color icon'),

    Task.countDocuments({ user: userId, status: 'completed' }),
    Task.countDocuments({ user: userId }),

    StudySession.find({ user: userId, date: { $gte: weekStart, $lte: weekEnd } }),

    Subject.find({ user: userId }),

    Task.countDocuments({
      user: userId,
      status: { $ne: 'completed' },
      dueDate: { $lt: todayStart },
    }),
  ]);

  const studyMinutesThisWeek = weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  // Subject-wise progress: tasks completed vs total per subject
  const subjectProgress = await Promise.all(
    subjects.map(async (subj) => {
      const [total, completed, minutes] = await Promise.all([
        Task.countDocuments({ user: userId, subject: subj._id }),
        Task.countDocuments({ user: userId, subject: subj._id, status: 'completed' }),
        StudySession.aggregate([
          { $match: { user: userId, subject: subj._id } },
          { $group: { _id: null, total: { $sum: '$durationMinutes' } } },
        ]),
      ]);

      return {
        subject: { _id: subj._id, name: subj.name, color: subj.color, icon: subj.icon },
        totalTasks: total,
        completedTasks: completed,
        progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
        studyMinutes: minutes[0]?.total || 0,
      };
    })
  );

  res.status(200).json({
    success: true,
    data: {
      todaysTasks,
      upcomingDeadlines,
      completedTasksCount,
      totalTasksCount,
      pendingTasksCount: totalTasksCount - completedTasksCount,
      overdueCount,
      studyMinutesThisWeek,
      studyHoursThisWeek: Math.round((studyMinutesThisWeek / 60) * 10) / 10,
      subjectProgress,
    },
  });
});

// @desc    Study hours chart data (last 7 days)
// @route   GET /api/dashboard/study-hours-weekly
// @access  Private
const getWeeklyStudyHours = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start, end } = lastNDays(7);

  const sessions = await StudySession.find({ user: userId, date: { $gte: start, $lte: end } });

  const dayLabels = [];
  const dayTotals = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dayLabels.push(key);
    dayTotals[key] = 0;
  }

  sessions.forEach((s) => {
    const key = new Date(s.date).toISOString().slice(0, 10);
    if (dayTotals[key] !== undefined) {
      dayTotals[key] += s.durationMinutes;
    }
  });

  const data = dayLabels.map((label) => ({
    date: label,
    hours: Math.round((dayTotals[label] / 60) * 10) / 10,
  }));

  res.status(200).json({ success: true, data });
});

// @desc    Study hours chart data (last 30 days, for monthly view)
// @route   GET /api/dashboard/study-hours-monthly
// @access  Private
const getMonthlyStudyHours = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start, end } = lastNDays(30);

  const sessions = await StudySession.find({ user: userId, date: { $gte: start, $lte: end } });

  const dayLabels = [];
  const dayTotals = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dayLabels.push(key);
    dayTotals[key] = 0;
  }

  sessions.forEach((s) => {
    const key = new Date(s.date).toISOString().slice(0, 10);
    if (dayTotals[key] !== undefined) {
      dayTotals[key] += s.durationMinutes;
    }
  });

  const data = dayLabels.map((label) => ({
    date: label,
    hours: Math.round((dayTotals[label] / 60) * 10) / 10,
  }));

  res.status(200).json({ success: true, data });
});

// @desc    Completed vs pending tasks chart
// @route   GET /api/dashboard/task-completion
// @access  Private
const getTaskCompletionStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [completed, pending, inProgress] = await Promise.all([
    Task.countDocuments({ user: userId, status: 'completed' }),
    Task.countDocuments({ user: userId, status: 'pending' }),
    Task.countDocuments({ user: userId, status: 'in-progress' }),
  ]);

  res.status(200).json({
    success: true,
    data: { completed, pending, inProgress, total: completed + pending + inProgress },
  });
});

// @desc    Subject-wise study distribution (for pie/doughnut chart)
// @route   GET /api/dashboard/subject-distribution
// @access  Private
const getSubjectDistribution = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const distribution = await StudySession.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$subject',
        totalMinutes: { $sum: '$durationMinutes' },
      },
    },
    {
      $lookup: {
        from: 'subjects',
        localField: '_id',
        foreignField: '_id',
        as: 'subjectInfo',
      },
    },
  ]);

  const data = distribution.map((item) => ({
    subjectId: item._id,
    name: item.subjectInfo[0]?.name || 'Uncategorized',
    color: item.subjectInfo[0]?.color || '#94a3b8',
    hours: Math.round((item.totalMinutes / 60) * 10) / 10,
  }));

  res.status(200).json({ success: true, data });
});

// @desc    Weekly productivity graph (tasks completed per day, last 7 days)
// @route   GET /api/dashboard/productivity
// @access  Private
const getProductivityStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start, end } = lastNDays(7);

  const tasks = await Task.find({
    user: userId,
    status: 'completed',
    completedAt: { $gte: start, $lte: end },
  });

  const dayLabels = [];
  const dayTotals = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dayLabels.push(key);
    dayTotals[key] = 0;
  }

  tasks.forEach((t) => {
    const key = new Date(t.completedAt).toISOString().slice(0, 10);
    if (dayTotals[key] !== undefined) {
      dayTotals[key] += 1;
    }
  });

  const data = dayLabels.map((label) => ({
    date: label,
    tasksCompleted: dayTotals[label],
  }));

  res.status(200).json({ success: true, data });
});

module.exports = {
  getDashboardSummary,
  getWeeklyStudyHours,
  getMonthlyStudyHours,
  getTaskCompletionStats,
  getSubjectDistribution,
  getProductivityStats,
};
