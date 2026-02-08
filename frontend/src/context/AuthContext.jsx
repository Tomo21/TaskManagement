import { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../services/api';

/**
 * Auth Context manages user authentication state.
 * Stores JWT token in localStorage for session persistence.
 */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('auth_token');
    const username = localStorage.getItem('auth_username');
    return token ? { token, username } : null;
  });

  const loginUser = useCallback(async (credentials) => {
    try {
      const data = await api.login(credentials);
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_username', data.username);
      setUser({ token: data.token, username: data.username });
      return data;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Login failed');
    }
  }, []);

  const registerUser = useCallback(async (details) => {
    try {
      const data = await api.register(details);
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_username', data.username);
      setUser({ token: data.token, username: data.username });
      return data;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Registration failed');
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_username');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loginUser, registerUser, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
