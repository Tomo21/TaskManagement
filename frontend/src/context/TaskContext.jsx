import { createContext, useContext, useReducer, useCallback } from 'react';
import * as api from '../services/api';

/**
 * Task Context provides global state management for tasks.
 * Uses useReducer for predictable state updates and useCallback for memoized actions.
 */

const TaskContext = createContext(null);

// ── Action Types ────────────────────────────────
const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_TASKS: 'SET_TASKS',
  ADD_TASK: 'ADD_TASK',
  UPDATE_TASK: 'UPDATE_TASK',
  REMOVE_TASK: 'REMOVE_TASK',
  SET_ERROR: 'SET_ERROR',
  SET_FILTERS: 'SET_FILTERS',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// ── Initial State ───────────────────────────────
const initialState = {
  tasks: [],
  loading: false,
  error: null,
  filters: {
    status: null,     // null = all, 0 = Pending, 1 = InProgress, 2 = Completed
    priority: null,   // null = all, 0-3
    search: '',
    sortBy: null,
    sortDesc: false,
  },
};

// ── Reducer ─────────────────────────────────────
function taskReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };

    case ACTIONS.SET_TASKS:
      return { ...state, tasks: action.payload, loading: false, error: null };

    case ACTIONS.ADD_TASK:
      return { ...state, tasks: [action.payload, ...state.tasks] };

    case ACTIONS.UPDATE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };

    case ACTIONS.REMOVE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      };

    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case ACTIONS.SET_FILTERS:
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}

// ── Provider Component ──────────────────────────
export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  /**
   * Fetch tasks from API with current filter settings.
   */
  const fetchTasks = useCallback(async (filters = {}) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    try {
      // Clean up filter params — remove nulls and empty strings
      const params = {};
      const mergedFilters = { ...state.filters, ...filters };

      if (mergedFilters.status !== null && mergedFilters.status !== undefined)
        params.status = mergedFilters.status;
      if (mergedFilters.priority !== null && mergedFilters.priority !== undefined)
        params.priority = mergedFilters.priority;
      if (mergedFilters.search)
        params.search = mergedFilters.search;
      if (mergedFilters.sortBy)
        params.sortBy = mergedFilters.sortBy;
      if (mergedFilters.sortDesc)
        params.sortDesc = mergedFilters.sortDesc;

      const tasks = await api.getTasks(params);
      dispatch({ type: ACTIONS.SET_TASKS, payload: tasks });
    } catch (err) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: err.response?.data?.message || 'Failed to fetch tasks',
      });
    }
  }, [state.filters]);

  /**
   * Create a new task and add it to state.
   */
  const addTask = useCallback(async (taskData) => {
    try {
      const task = await api.createTask(taskData);
      dispatch({ type: ACTIONS.ADD_TASK, payload: task });
      return task;
    } catch (err) {
      const message = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(', ')
        : err.response?.data?.message || 'Failed to create task';
      throw new Error(message);
    }
  }, []);

  /**
   * Update an existing task.
   */
  const editTask = useCallback(async (id, taskData) => {
    try {
      const task = await api.updateTask(id, taskData);
      dispatch({ type: ACTIONS.UPDATE_TASK, payload: task });
      return task;
    } catch (err) {
      const message = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(', ')
        : err.response?.data?.message || 'Failed to update task';
      throw new Error(message);
    }
  }, []);

  /**
   * Toggle task completion status.
   */
  const toggleTaskStatus = useCallback(async (id) => {
    try {
      const task = await api.toggleTask(id);
      dispatch({ type: ACTIONS.UPDATE_TASK, payload: task });
      return task;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to toggle task');
    }
  }, []);

  /**
   * Reorder tasks (for drag-and-drop).
   */
  const reorder = useCallback(async (taskIds) => {
    try {
      await api.reorderTasks(taskIds);
    } catch (err) {
      throw new Error('Failed to reorder tasks');
    }
  }, []);

  /**
   * Delete a task.
   */
  const removeTask = useCallback(async (id) => {
    try {
      await api.deleteTask(id);
      dispatch({ type: ACTIONS.REMOVE_TASK, payload: id });
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to delete task');
    }
  }, []);

  /**
   * Update filter settings.
   */
  const setFilters = useCallback((filters) => {
    dispatch({ type: ACTIONS.SET_FILTERS, payload: filters });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  }, []);

  const value = {
    ...state,
    fetchTasks,
    addTask,
    editTask,
    toggleTaskStatus,
    reorder,
    removeTask,
    setFilters,
    clearError,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

/**
 * Custom hook to access task context.
 * Throws if used outside of TaskProvider.
 */
export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
}
