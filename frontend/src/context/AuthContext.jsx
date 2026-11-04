/**
 * src/context/AuthContext.jsx
 * MindFul Authentication Context
 *
 * Strategy:
 * - On mount, checks GET /api/health to detect whether the FastAPI server is running.
 * - If API is AVAILABLE: uses real register/login/logout/me endpoints via api.js
 * - If API is UNAVAILABLE: gracefully falls back to mock auth (localStorage only)
 *
 * This means the existing Login/Register UI always works, even without the backend.
 * When the backend starts, it is used automatically on the next login.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import * as apiService from '../services/api';

const AuthContext = createContext(null);

// ── Mock auth helpers (used when API is unavailable) ─────────────────────────

function createMockUser(name, email) {
  return { name: name || email.split('@')[0] || 'You', email, id: null };
}

function persistMockUser(user) {
  if (user) {
    localStorage.setItem('mindful_auth_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('mindful_auth_user');
  }
}

function loadMockUser() {
  try {
    const saved = localStorage.getItem('mindful_auth_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

// ── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  // Whether the FastAPI server is reachable
  const [apiAvailable, setApiAvailable] = useState(false);
  const [apiChecked, setApiChecked] = useState(false);

  // Current user (null = not authenticated)
  const [user, setUser] = useState(null);
  // Loading state for async auth operations
  const [authLoading, setAuthLoading] = useState(true);

  const isAuthenticated = Boolean(user);

  // ── On mount: detect API availability and restore session ─────────────────

  useEffect(() => {
    let cancelled = false;

    async function init() {
      // 1. Check API health (non-blocking, quick timeout)
      let apiOk = false;
      try {
        apiOk = await Promise.race([
          apiService.checkHealth(),
          new Promise((resolve) => setTimeout(() => resolve(false), 2500)),
        ]);
      } catch {
        apiOk = false;
      }

      if (cancelled) return;
      setApiAvailable(apiOk);
      setApiChecked(true);

      // 2. Restore session
      if (apiOk) {
        // Try to restore from JWT token
        const token = apiService.getToken();
        if (token) {
          try {
            const userData = await apiService.getCurrentUser();
            if (!cancelled) setUser(userData);
          } catch {
            // Token expired or invalid — clear it
            apiService.clearToken();
            persistMockUser(null);
          }
        } else {
          // No token — try mock fallback user (for smooth migration)
          const mockUser = loadMockUser();
          if (mockUser) persistMockUser(null); // Clear stale mock session
        }
      } else {
        // API unavailable — restore from mock localStorage session
        const mockUser = loadMockUser();
        if (!cancelled && mockUser) setUser(mockUser);
      }

      if (!cancelled) setAuthLoading(false);
    }

    init();
    return () => { cancelled = true; };
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────

  const login = useCallback(async (email, password) => {
    setAuthLoading(true);
    try {
      if (apiAvailable) {
        // Real API login
        const data = await apiService.login(email, password);
        const userData = data.user;
        setUser(userData);
        persistMockUser(null); // Clear any stale mock session
        return { success: true, user: userData };
      } else {
        // Mock fallback
        await new Promise((r) => setTimeout(r, 600));
        const mockUser = createMockUser(null, email);
        setUser(mockUser);
        persistMockUser(mockUser);
        return { success: true, user: mockUser };
      }
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Login failed. Please try again.',
      };
    } finally {
      setAuthLoading(false);
    }
  }, [apiAvailable]);

  // ── Register ──────────────────────────────────────────────────────────────

  const register = useCallback(async (name, email, password) => {
    setAuthLoading(true);
    try {
      if (apiAvailable) {
        // Real API registration
        const data = await apiService.register(name, email, password);
        const userData = data.user;
        setUser(userData);
        persistMockUser(null);
        return { success: true, user: userData };
      } else {
        // Mock fallback
        await new Promise((r) => setTimeout(r, 700));
        const mockUser = createMockUser(name, email);
        setUser(mockUser);
        persistMockUser(mockUser);
        return { success: true, user: mockUser };
      }
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Registration failed. Please try again.',
      };
    } finally {
      setAuthLoading(false);
    }
  }, [apiAvailable]);

  // ── Logout ────────────────────────────────────────────────────────────────

  const logout = useCallback(async () => {
    if (apiAvailable) {
      await apiService.logout(); // Also clears token
    }
    setUser(null);
    persistMockUser(null);
    apiService.clearToken();
  }, [apiAvailable]);

  // ── Context value ─────────────────────────────────────────────────────────

  const value = {
    user,
    isAuthenticated,
    authLoading,
    apiAvailable,
    apiChecked,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
