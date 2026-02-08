import { useState } from 'react';
import {
  Check, Circle, Clock, GripVertical, Pencil, Trash2, Calendar,
} from 'lucide-react';
import {
  STATUS, STATUS_LABELS, STATUS_BADGE, PRIORITY_LABELS, PRIORITY_BADGE, formatDate, formatDueDate,
} from '../services/utils';
import { useTaskContext } from '../context/TaskContext';

/**
 * Individual task card with status toggle, edit, and delete actions.
 * Displays title, description preview, status/priority badges, and due date.
 */
export default function TaskCard({ task, onEdit, dragHandleProps = {} }) {
  const { toggleTaskStatus, removeTask } = useTaskContext();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const isCompleted = task.status === STATUS.COMPLETED;
  const dueInfo = formatDueDate(task.dueDate);

  const handleToggle = async () => {
    setIsToggling(true);
    try { await toggleTaskStatus(task.id); }
    catch { /* handled by context */ }
    finally { setIsToggling(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    setIsDeleting(true);
    try { await removeTask(task.id); }
    catch { setIsDeleting(false); }
  };

  return (
    <div className={`card card-hover group animate-fade-in ${isDeleting ? 'opacity-50 scale-95' : ''} ${isCompleted ? 'opacity-70' : ''} transition-all duration-200`}>
      <div className="p-4 flex items-start gap-3">
        {/* Drag Handle */}
        <div {...dragHandleProps} className="mt-1 cursor-grab active:cursor-grabbing text-surface-300 opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="w-4 h-4" />
        </div>

        {/* Status Toggle Button */}
        <button
          onClick={handleToggle}
          disabled={isToggling}
          className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
            isCompleted
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : task.status === STATUS.IN_PROGRESS
              ? 'border-blue-400 hover:bg-blue-50'
              : 'border-surface-300 hover:border-accent hover:bg-accent-muted'
          }`}
          title={isCompleted ? 'Mark as pending' : 'Mark as complete'}
        >
          {isCompleted && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
          {task.status === STATUS.IN_PROGRESS && <Clock className="w-3 h-3 text-blue-500" />}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-medium text-surface-900 leading-snug ${isCompleted ? 'line-through text-surface-400' : ''}`}>
              {task.title}
            </h3>
            {/* Action Buttons */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button onClick={() => onEdit(task)} className="btn-ghost p-1.5" title="Edit">
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button onClick={handleDelete} className="btn-ghost p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50" title="Delete">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Description preview */}
          {task.description && (
            <p className={`mt-1 text-sm leading-relaxed line-clamp-2 ${isCompleted ? 'text-surface-300' : 'text-surface-500'}`}>
              {task.description}
            </p>
          )}

          {/* Meta row: badges + due date + created date */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className={`badge ${STATUS_BADGE[task.status]}`}>
              {STATUS_LABELS[task.status]}
            </span>
            <span className={`badge ${PRIORITY_BADGE[task.priority]}`}>
              {PRIORITY_LABELS[task.priority]}
            </span>

            {dueInfo && (
              <span className={`inline-flex items-center gap-1 text-xs ${dueInfo.isOverdue && !isCompleted ? 'text-red-500 font-medium' : 'text-surface-400'}`}>
                <Calendar className="w-3 h-3" />
                {dueInfo.isOverdue && !isCompleted ? 'Overdue: ' : 'Due: '}
                {dueInfo.label}
              </span>
            )}

            <span className="text-xs text-surface-300 ml-auto hidden sm:inline">
              {formatDate(task.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
