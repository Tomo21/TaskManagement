/**
 * Utility functions for formatting task data for display.
 */

/** Status enum values matching the backend */
export const STATUS = {
  PENDING: 0,
  IN_PROGRESS: 1,
  COMPLETED: 2,
};

/** Priority enum values matching the backend */
export const PRIORITY = {
  LOW: 0,
  MEDIUM: 1,
  HIGH: 2,
  CRITICAL: 3,
};

/** Human-readable status labels */
export const STATUS_LABELS = {
  [STATUS.PENDING]: 'Pending',
  [STATUS.IN_PROGRESS]: 'In Progress',
  [STATUS.COMPLETED]: 'Completed',
};

/** Human-readable priority labels */
export const PRIORITY_LABELS = {
  [PRIORITY.LOW]: 'Low',
  [PRIORITY.MEDIUM]: 'Medium',
  [PRIORITY.HIGH]: 'High',
  [PRIORITY.CRITICAL]: 'Critical',
};

/** CSS badge classes for each status */
export const STATUS_BADGE = {
  [STATUS.PENDING]: 'badge-pending',
  [STATUS.IN_PROGRESS]: 'badge-progress',
  [STATUS.COMPLETED]: 'badge-done',
};

/** CSS badge classes for each priority */
export const PRIORITY_BADGE = {
  [PRIORITY.LOW]: 'badge-low',
  [PRIORITY.MEDIUM]: 'badge-medium',
  [PRIORITY.HIGH]: 'badge-high',
  [PRIORITY.CRITICAL]: 'badge-critical',
};

/**
 * Format a date string for display.
 * Returns relative format for recent dates, short format otherwise.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Format a due date, highlighting overdue tasks.
 */
export function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const isOverdue = date < now;
  const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return { label, isOverdue };
}
