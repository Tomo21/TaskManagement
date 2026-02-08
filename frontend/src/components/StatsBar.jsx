import { CheckCircle2, Clock, AlertCircle, BarChart3 } from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { STATUS } from '../services/utils';

/**
 * Dashboard stats cards showing task counts by status.
 * Provides a quick overview of project progress.
 */
export default function StatsBar() {
  const { tasks } = useTaskContext();

  const stats = [
    {
      label: 'Total',
      count: tasks.length,
      icon: BarChart3,
      color: 'text-surface-600',
      bg: 'bg-surface-50',
    },
    {
      label: 'Pending',
      count: tasks.filter((t) => t.status === STATUS.PENDING).length,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'In Progress',
      count: tasks.filter((t) => t.status === STATUS.IN_PROGRESS).length,
      icon: AlertCircle,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Completed',
      count: tasks.filter((t) => t.status === STATUS.COMPLETED).length,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div key={stat.label} className="card p-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900 leading-none">{stat.count}</p>
              <p className="text-xs text-surface-400 mt-0.5">{stat.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
