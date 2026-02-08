import { useState, useEffect } from 'react';
import { Search, Filter, X, ArrowUpDown } from 'lucide-react';
import { STATUS_LABELS, PRIORITY_LABELS } from '../services/utils';
import { useTaskContext } from '../context/TaskContext';

/**
 * Filter bar with status tabs, priority filter, search input, and sort controls.
 * Updates the task context filters which triggers re-fetching.
 */
export default function FilterBar() {
  const { filters, setFilters, fetchTasks } = useTaskContext();
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        setFilters({ search: searchInput });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Re-fetch whenever filters change
  useEffect(() => {
    fetchTasks(filters);
  }, [filters.status, filters.priority, filters.search, filters.sortBy, filters.sortDesc]);

  const statusOptions = [
    { value: null, label: 'All' },
    ...Object.entries(STATUS_LABELS).map(([val, label]) => ({ value: Number(val), label })),
  ];

  const clearFilters = () => {
    setSearchInput('');
    setFilters({ status: null, priority: null, search: '', sortBy: null, sortDesc: false });
  };

  const hasActiveFilters = filters.status !== null || filters.priority !== null || filters.search;

  return (
    <div className="space-y-3">
      {/* Status Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Status Tabs */}
        <div className="flex bg-surface-100 rounded-xl p-1 gap-0.5">
          {statusOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={() => setFilters({ status: opt.value })}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-150 ${
                filters.status === opt.value
                  ? 'bg-white text-surface-900 shadow-sm'
                  : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tasks..."
            className="input-field pl-9 pr-9 py-2 text-sm"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-surface-400 hover:text-surface-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Advanced Filter Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`btn-ghost text-sm ${showAdvanced ? 'bg-surface-100' : ''}`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>

          {hasActiveFilters && (
            <button onClick={clearFilters} className="btn-ghost text-sm text-accent">
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters (expandable) */}
      {showAdvanced && (
        <div className="flex flex-wrap items-center gap-3 p-3 bg-surface-50 rounded-xl border border-surface-100 animate-slide-down">
          {/* Priority Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-surface-500 uppercase tracking-wider">Priority:</span>
            <div className="flex gap-1">
              <button
                onClick={() => setFilters({ priority: null })}
                className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                  filters.priority === null ? 'bg-accent text-white' : 'bg-white text-surface-600 hover:bg-surface-100'
                }`}
              >
                All
              </button>
              {Object.entries(PRIORITY_LABELS).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setFilters({ priority: Number(val) })}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                    filters.priority === Number(val) ? 'bg-accent text-white' : 'bg-white text-surface-600 hover:bg-surface-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs font-medium text-surface-500 uppercase tracking-wider">Sort:</span>
            <select
              value={filters.sortBy || ''}
              onChange={(e) => setFilters({ sortBy: e.target.value || null })}
              className="text-xs bg-white border border-surface-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-accent/20"
            >
              <option value="">Default</option>
              <option value="createdAt">Date Created</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
            <button
              onClick={() => setFilters({ sortDesc: !filters.sortDesc })}
              className={`btn-ghost p-1 ${filters.sortDesc ? 'text-accent' : ''}`}
              title={filters.sortDesc ? 'Descending' : 'Ascending'}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
