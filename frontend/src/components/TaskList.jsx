import { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Inbox } from 'lucide-react';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import { useTaskContext } from '../context/TaskContext';

/**
 * Wrapper component that makes a TaskCard sortable via drag-and-drop.
 */
function SortableTaskCard({ task, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <TaskCard task={task} onEdit={onEdit} dragHandleProps={listeners} />
    </div>
  );
}

/**
 * Main task list component.
 * Renders filterable, sortable task cards with drag-and-drop reordering.
 * Includes a floating "Add Task" button and modal form.
 */
export default function TaskList() {
  const { tasks, loading, error, reorder, fetchTasks } = useTaskContext();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Drag-and-drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback(
    async (event) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      // Compute new order
      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);

      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = [...tasks];
      const [moved] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, moved);

      try {
        await reorder(reordered.map((t) => t.id));
        // Re-fetch to get updated sort orders
        await fetchTasks();
      } catch {
        // Will revert on re-fetch
      }
    },
    [tasks, reorder, fetchTasks]
  );

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  // ── Loading State ────────────────────────────
  if (loading && tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-8 h-8 border-3 border-surface-200 border-t-accent rounded-full animate-spin" />
        <p className="mt-4 text-sm text-surface-400">Loading tasks...</p>
      </div>
    );
  }

  // ── Error State ──────────────────────────────
  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-100 rounded-2xl text-center">
        <p className="text-red-600 font-medium">{error}</p>
        <button onClick={() => fetchTasks()} className="btn-secondary mt-3 text-sm">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Task Count & Add Button */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-surface-400">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </p>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Empty State */}
      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface-100 flex items-center justify-center mb-4">
            <Inbox className="w-8 h-8 text-surface-300" />
          </div>
          <h3 className="text-lg font-semibold text-surface-700 mb-1">No tasks found</h3>
          <p className="text-sm text-surface-400 mb-4 max-w-xs">
            Create your first task or adjust your filters to see existing tasks.
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus className="w-4 h-4" />
            Create a Task
          </button>
        </div>
      ) : (
        /* Sortable Task List */
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {tasks.map((task) => (
                <SortableTaskCard key={task.id} task={task} onEdit={handleEdit} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Task Form Modal */}
      {showForm && <TaskForm task={editingTask} onClose={handleCloseForm} />}
    </>
  );
}
