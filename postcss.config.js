import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { LuPlus, LuPencil, LuTrash2, LuBookOpen } from 'react-icons/lu';
import DashboardLayout from '../components/DashboardLayout';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { subjectAPI } from '../api/services';
import { SUBJECT_COLORS, SUBJECT_ICONS } from '../utils/format';

const emptyForm = { name: '', color: SUBJECT_COLORS[0], icon: SUBJECT_ICONS[0], description: '', targetHoursPerWeek: 0 };

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadSubjects = async () => {
    setLoading(true);
    try {
      const res = await subjectAPI.getAll();
      setSubjects(res.data.data);
    } catch (err) {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingId(subject._id);
    setForm({
      name: subject.name,
      color: subject.color,
      icon: subject.icon,
      description: subject.description || '',
      targetHoursPerWeek: subject.targetHoursPerWeek || 0,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Subject name is required';
    if (form.targetHoursPerWeek < 0) errs.targetHoursPerWeek = 'Must be 0 or more';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editingId) {
        await subjectAPI.update(editingId, form);
        toast.success('Subject updated');
      } else {
        await subjectAPI.create(form);
        toast.success('Subject created');
      }
      setModalOpen(false);
      loadSubjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save subject');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await subjectAPI.remove(deleteTarget);
      toast.success('Subject deleted');
      loadSubjects();
    } catch (err) {
      toast.error('Failed to delete subject');
    }
  };

  return (
    <DashboardLayout title="Subjects">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage the subjects you're studying and track progress per subject.
        </p>
        <button onClick={openCreateModal} className="btn-primary">
          <LuPlus size={16} /> Add Subject
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card h-32 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={LuBookOpen}
          title="No subjects yet"
          message="Add your first subject to start organizing your study plan."
          action={
            <button onClick={openCreateModal} className="btn-primary">
              <LuPlus size={16} /> Add Subject
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <div key={subject._id} className="card p-5 transition-shadow hover:shadow-card-hover">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-lg"
                    style={{ backgroundColor: `${subject.color}20` }}
                  >
                    {subject.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-white">{subject.name}</h3>
                    <span className="text-xs text-slate-400">
                      Target: {subject.targetHoursPerWeek}h/week
                    </span>
                  </div>
                </div>
                <div
                  className="mt-1 h-3 w-3 rounded-full"
                  style={{ backgroundColor: subject.color }}
                />
              </div>
              {subject.description && (
                <p className="mb-3 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                  {subject.description}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button onClick={() => openEditModal(subject)} className="btn-ghost !px-2 !py-1.5">
                  <LuPencil size={15} />
                </button>
                <button
                  onClick={() => setDeleteTarget(subject._id)}
                  className="btn-ghost !px-2 !py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <LuTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Subject' : 'Add Subject'}>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="label">Subject Name</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Data Structures"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>

          <div className="mb-4">
            <label className="label">Description (optional)</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Brief description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="mb-4">
            <label className="label">Target Hours / Week</label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="input"
              value={form.targetHoursPerWeek}
              onChange={(e) => setForm({ ...form, targetHoursPerWeek: Number(e.target.value) })}
            />
            {errors.targetHoursPerWeek && <p className="form-error">{errors.targetHoursPerWeek}</p>}
          </div>

          <div className="mb-4">
            <label className="label">Icon</label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_ICONS.map((icon) => (
                <button
                  type="button"
                  key={icon}
                  onClick={() => setForm({ ...form, icon })}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border text-base transition-colors ${
                    form.icon === icon
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/40'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="label">Color</label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((color) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setForm({ ...form, color })}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    form.color === color ? 'scale-110 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner /> : editingId ? 'Save Changes' : 'Create Subject'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Subject"
        message="This will remove the subject. Related tasks and sessions will be kept but unlinked. This action cannot be undone."
      />
    </DashboardLayout>
  );
};

export default Subjects;
