import { useEffect } from 'react';
import { TaskProvider, useTaskContext } from './context/TaskContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import FilterBar from './components/FilterBar';
import TaskList from './components/TaskList';

/**
 * Main dashboard page that composes all task management components.
 */
function Dashboard() {
  const { fetchTasks } = useTaskContext();

  // Initial data fetch on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Stats Overview */}
      <StatsBar />

      {/* Filters */}
      <FilterBar />

      {/* Task List with Drag & Drop */}
      <TaskList />
    </div>
  );
}

/**
 * Root App component wrapping everything in context providers.
 */
export default function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <div className="min-h-screen bg-surface-50">
          <Header />
          <main>
            <Dashboard />
          </main>
        </div>
      </TaskProvider>
    </AuthProvider>
  );
}
