import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { LuPlus, LuPencil, LuTrash2, LuSearch, LuListChecks } from 'react-icons/lu';
import DashboardLayout from '../components/DashboardLayout';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { PriorityBadge, StatusBadge, TypeBadge } from '../components/Badges';
import { taskAPI, subjectAPI } from '../api/services';
import { formatRelativeDue, isOverdue } from '../utils/format';

const emptyForm = {
  title: '',
  description: '',
  subject: '',
  type: 'task',
  dueDate: '',
  priority: 'medium',
  status: 'pending',
};

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [sort, setSort] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadSubjects = async () => {
    try {
      const res = await subjectAPI.getAll();
      setSubjects(res.data.data);
    } catch (err) {
      // silent
    }
  };

  const loadTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (subjectFilter) params.subject = subjectFilter;
      if (sort) params.sort = sort;
      const res = await taskAPI.getAll(params);
      setTasks(res.data.data);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => loadTasks(), 300);
    return () => clearTimeout(debounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, priorityFilter, subjectFilter, sort]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || '',
      subject: task.subject?._id || '',
      type: task.type,
      dueDate: new Date(task.dueDate).toISOString().slice(0, 16),
      priority: task.priority,
      status: task.status,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.dueDate) errs.dueDate = 'Due date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, subject: form.subject || null };
      if (editingId) {
        await taskAPI.update(editingId, payload);
        toast.success('Task updated');
      } else {
        await taskAPI.create(payload);
        toast.success('Task created');
      }
      setModalOpen(false);
      loadTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleComplete = async (id) => {
    try {
      await taskAPI.toggleComplete(id);
      loadTasks();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    try {
      await taskAPI.remove(deleteTarget);
      toast.success('Task deleted');
      loadTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const activeFilterCount = useMemo(
    () => [statusFilter, priorityFilter, subjectFilter].filter(Boolean).length,
    [statusFilter, priorityFilter, subjectFilter]
  );

  return (
    <DashboardLayout title="Tasks">
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search tasks..."
              className="input pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button onClick={openCreateModal} className="btn-primary whitespace-nowrap">
            <LuPlus size={16} /> Add Task
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <select className="input !w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select className="input !w-auto" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="input !w-auto" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
          <select className="input !w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Sort: Due Date ↑</option>
            <option value="dueDateDesc">Sort: Due Date ↓</option>
            <option value="priority">Sort: Priority</option>
            <option value="createdAt">Sort: Newest</option>
            <option value="title">Sort: Title A-Z</option>
          </select>
          {activeFilterCount > 0 && (
            <button
              onClick={() => {
                setStatusFilter('');
                setPriorityFilter('');
                setSubjectFilter('');
              }}
              className="btn-ghost text-xs"
            >
              Clear filters ({activeFilterCount})
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-16 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={LuListChecks}
          title="No tasks found"
          message="Try adjusting your filters or add a new task."
          action={
            <button onClick={openCreateModal} className="btn-primary">
              <LuPlus size={16} /> Add Task
            </button>
          }
        />
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.map((task) => (
            <div key={task._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <input
                  type="checkbox"
                  checked={task.status === 'completed'}
                  onChange={() => handleToggleComplete(task._id)}
                  className="mt-1 h-4 w-4 flex-shrink-0 rounded accent-primary-600"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={`text-sm font-medium ${
                        task.status === 'completed'
                          ? 'text-slate-400 line-through'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {task.title}
                    </p>
                    <TypeBadge type={task.type} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    {task.subject && (
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: task.subject.color }} />
                        {task.subject.name}
                      </span>
                    )}
                    <span className={isOverdue(task.dueDate, task.status) ? 'font-medium text-red-500' : ''}>
                      Due {formatRelativeDue(task.dueDate)}
                      {isOverdue(task.dueDate, task.status) ? ' (Overdue)' : ''}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 pl-7 sm:pl-0">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
                <button onClick={() => openEditModal(task)} className="btn-ghost !px-2 !py-1.5">
                  <LuPencil size={15} />
                </button>
                <button
                  onClick={() => setDeleteTarget(task._id)}
                  className="btn-ghost !px-2 !py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <LuTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Task' : 'Add Task'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="label">Title</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Complete assignment 3"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title && <p className="form-error">{errors.title}</p>}
          </div>

          <div className="mb-4">
            <label className="label">Description (optional)</label>
            <textarea
              className="input"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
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
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="task">Task</option>
                <option value="assignment">Assignment</option>
                <option value="exam">Exam</option>
                <option value="reminder">Reminder</option>
              </select>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Due Date</label>
              <input
                type="datetime-local"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
              {errors.dueDate && <p className="form-error">{errors.dueDate}</p>}
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner /> : editingId ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
      />
    </DashboardLayout>
  );
};

export default Tasks;
