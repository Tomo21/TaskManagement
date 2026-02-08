import { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { PRIORITY, PRIORITY_LABELS, STATUS, STATUS_LABELS } from '../services/utils';
import { useTaskContext } from '../context/TaskContext';

/**
 * Modal form for creating or editing a task.
 * Handles validation, submission, and error display.
 *
 * @param {Object} task - Existing task to edit (null for create mode)
 * @param {Function} onClose - Callback to close the modal
 */
export default function TaskForm({ task, onClose }) {
  const { addTask, editTask } = useTaskContext();
  const isEdit = !!task;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: PRIORITY.MEDIUM,
    status: STATUS.PENDING,
    dueDate: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill form when editing
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority ?? PRIORITY.MEDIUM,
        status: task.status ?? STATUS.PENDING,
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      });
    }
  }, [task]);

  /** Client-side validation */
  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    else if (formData.title.trim().length > 200) errs.title = 'Title must be under 200 characters';
    if (formData.description.length > 2000) errs.description = 'Description must be under 2000 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        priority: Number(formData.priority),
        dueDate: formData.dueDate || null,
      };

      if (isEdit) {
        payload.status = Number(formData.status);
        await editTask(task.id, payload);
      } else {
        await addTask(payload);
      }
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-surface-900/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
          <h2 className="text-lg font-bold text-surface-900 font-display">
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} className="btn-ghost p-2 -mr-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6" role="form" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">
                Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={handleChange('title')}
                placeholder="What needs to be done?"
                className={`input-field ${errors.title ? 'border-red-300 focus:ring-red-200 focus:border-red-400' : ''}`}
                autoFocus
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">Description</label>
              <textarea
                value={formData.description}
                onChange={handleChange('description')}
                placeholder="Add details or notes..."
                rows={3}
                className={`input-field resize-none ${errors.description ? 'border-red-300' : ''}`}
              />
              {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
            </div>

            {/* Priority & Status row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">Priority</label>
                <select value={formData.priority} onChange={handleChange('priority')} className="input-field">
                  {Object.entries(PRIORITY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>

              {isEdit && (
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">Status</label>
                  <select value={formData.status} onChange={handleChange('status')} className="input-field">
                    {Object.entries(STATUS_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>
                </div>
              )}

              {!isEdit && (
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">Due Date</label>
                  <input type="date" value={formData.dueDate} onChange={handleChange('dueDate')} className="input-field" />
                </div>
              )}
            </div>

            {/* Due Date for edit mode */}
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">Due Date</label>
                <input type="date" value={formData.dueDate} onChange={handleChange('dueDate')} className="input-field" />
              </div>
            )}

            {/* Submission error */}
            {errors.submit && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                {errors.submit}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-surface-100">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                <>
                  {isEdit ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {isEdit ? 'Save Changes' : 'Create Task'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
