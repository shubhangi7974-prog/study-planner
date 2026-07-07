import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { LuPlay, LuPause, LuSquare, LuPlus, LuTrash2, LuTimer } from 'react-icons/lu';
import DashboardLayout from '../components/DashboardLayout';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { sessionAPI, subjectAPI } from '../api/services';
import { formatDateTime, minutesToHoursLabel } from '../utils/format';

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ today: 0, week: 0, month: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ subject: '', durationMinutes: '', date: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Timer state
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerSubject, setTimerSubject] = useState('');
  const intervalRef = useRef(null);

  const loadSubjects = async () => {
    try {
      const res = await subjectAPI.getAll();
      setSubjects(res.data.data);
    } catch (err) {
      // silent
    }
  };

  const loadStats = async () => {
    try {
      const [todayRes, weekRes, monthRes] = await Promise.all([
        sessionAPI.getAll({ range: 'today' }),
        sessionAPI.getAll({ range: 'week' }),
        sessionAPI.getAll({ range: 'month' }),
      ]);
      const sum = (arr) => arr.reduce((s, x) => s + x.durationMinutes, 0);
      setStats({
        today: sum(todayRes.data.data),
        week: sum(weekRes.data.data),
        month: sum(monthRes.data.data),
      });
    } catch (err) {
      // silent
    }
  };

  const loadSessions = async () => {
    setLoading(true);
    try {
      const res = await sessionAPI.getAll();
      setSessions(res.data.data);
    } catch (err) {
      toast.error('Failed to load study sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
    loadSessions();
    loadStats();
  }, []);

  useEffect(() => {
    if (timerRunning) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds((s) => s + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [timerRunning]);

  const formatTimer = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStopTimer = async () => {
    setTimerRunning(false);
    const minutes = Math.round(timerSeconds / 60);
    if (minutes < 1) {
      toast.error('Timer session too short to log (minimum 1 minute)');
      setTimerSeconds(0);
      return;
    }
    try {
      await sessionAPI.create({
        subject: timerSubject || null,
        durationMinutes: minutes,
        date: new Date().toISOString(),
        mode: 'timer',
        notes: 'Logged via study timer',
      });
      toast.success(`Logged ${minutes} minute session!`);
      setTimerSeconds(0);
      loadSessions();
      loadStats();
    } catch (err) {
      toast.error('Failed to save timer session');
    }
  };

  const openCreateModal = () => {
    setForm({ subject: '', durationMinutes: '', date: new Date().toISOString().slice(0, 16), notes: '' });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.durationMinutes || Number(form.durationMinutes) < 1) errs.durationMinutes = 'Enter a valid duration';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await sessionAPI.create({
        subject: form.subject || null,
        durationMinutes: Number(form.durationMinutes),
        date: form.date || new Date().toISOString(),
        notes: form.notes,
        mode: 'manual',
      });
      toast.success('Study session logged');
      setModalOpen(false);
      loadSessions();
      loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log session');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await sessionAPI.remove(deleteTarget);
      toast.success('Session deleted');
      loadSessions();
      loadStats();
    } catch (err) {
      toast.error('Failed to delete session');
    }
  };

  return (
    <DashboardLayout title="Study Sessions">
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-4 text-center">
          <p className="text-xs font-medium uppercase text-slate-400">Today</p>
          <p className="mt-1 text-xl font-bold text-slate-800 dark:text-white">
            {minutesToHoursLabel(stats.today)}
          </p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs font-medium uppercase text-slate-400">This Week</p>
          <p className="mt-1 text-xl font-bold text-slate-800 dark:text-white">
            {minutesToHoursLabel(stats.week)}
          </p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs font-medium uppercase text-slate-400">This Month</p>
          <p className="mt-1 text-xl font-bold text-slate-800 dark:text-white">
            {minutesToHoursLabel(stats.month)}
          </p>
        </div>
      </div>

      {/* Timer Card */}
      <div className="card mb-6 p-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300">
              <LuTimer size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Study Timer</p>
              <select
                className="input mt-1 !w-48 !py-1 text-xs"
                value={timerSubject}
                onChange={(e) => setTimerSubject(e.target.value)}
                disabled={timerRunning}
              >
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-3xl font-mono font-bold tabular-nums text-slate-800 dark:text-white">
            {formatTimer(timerSeconds)}
          </div>

          <div className="flex gap-2">
            {!timerRunning ? (
              <button onClick={() => setTimerRunning(true)} className="btn-primary">
                <LuPlay size={16} /> {timerSeconds > 0 ? 'Resume' : 'Start'}
              </button>
            ) : (
              <button onClick={() => setTimerRunning(false)} className="btn-secondary">
                <LuPause size={16} /> Pause
              </button>
            )}
            <button
              onClick={handleStopTimer}
              disabled={timerSeconds === 0}
              className="btn-danger"
            >
              <LuSquare size={16} /> Stop & Save
            </button>
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Session History</h3>
        <button onClick={openCreateModal} className="btn-primary">
          <LuPlus size={16} /> Log Manually
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card h-16 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={LuTimer}
          title="No study sessions yet"
          message="Use the timer above or log a session manually to start tracking your study time."
        />
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {sessions.map((session) => (
            <div key={session._id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                {session.subject && (
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: session.subject.color }}
                  />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {session.subject?.name || 'General study'} —{' '}
                    {minutesToHoursLabel(session.durationMinutes)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatDateTime(session.date)} • {session.mode === 'timer' ? 'Timer' : 'Manual'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDeleteTarget(session._id)}
                className="btn-ghost !px-2 !py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
              >
                <LuTrash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Study Session">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="label">Subject</label>
            <select className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
              <option value="">No subject</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.icon} {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="label">Duration (minutes)</label>
            <input
              type="number"
              min="1"
              className="input"
              placeholder="e.g. 45"
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
            {errors.durationMinutes && <p className="form-error">{errors.durationMinutes}</p>}
          </div>
          <div className="mb-4">
            <label className="label">Date & Time</label>
            <input
              type="datetime-local"
              className="input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="mb-6">
            <label className="label">Notes (optional)</label>
            <textarea
              className="input"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner /> : 'Save Session'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Session"
        message="Are you sure you want to delete this study session record?"
      />
    </DashboardLayout>
  );
};

export default Sessions;
