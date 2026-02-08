import { CheckSquare, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * App header with branding and optional auth controls.
 */
export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-surface-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shadow-glow">
            <CheckSquare className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-lg font-bold text-surface-900 tracking-tight font-display">
            TaskFlow
          </h1>
        </div>

        {/* Auth Controls */}
        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-surface-500">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">{user.username}</span>
            </div>
            <button onClick={logout} className="btn-ghost text-sm" title="Sign out">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
