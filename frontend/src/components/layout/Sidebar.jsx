import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Smile,
  Activity,
  BookOpen,
  Bot,
  HeartPulse,
  LifeBuoy,
  Settings,
  LogOut,
  X,
  Waves,
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';

const mainNav = [
  { name: 'Home', path: '/home', icon: Home },
  { name: 'Check-In', path: '/check-in', icon: Smile },
  { name: 'My Mood', path: '/mood', icon: Activity },
  { name: 'Journal', path: '/journal', icon: BookOpen },
];

const companionNav = [
  { name: 'MindFul AI', path: '/ai', icon: Bot, badge: 'AI' },
  { name: 'Wellness', path: '/wellness', icon: HeartPulse },
  { name: 'Support', path: '/support', icon: LifeBuoy },
];

export default function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const userName = user?.name || 'You';
  const userEmail = user?.email || '';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Persistent Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[var(--surface-elevated)] border-r border-[var(--border)] flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header & Logo */}
        <div className="p-5 flex items-center justify-between border-b border-[var(--border)]">
          <NavLink to="/home" className="flex items-center gap-2.5 group">
            <div className="p-2 bg-[var(--secondary)]/40 text-[var(--primary)] rounded-lg border border-[var(--primary)]/30">
              <Waves className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                MindFul
              </span>
            </div>
          </NavLink>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface)] lg:hidden"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* MAIN SECTION */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              Main
            </div>
            <nav className="space-y-1">
              {mainNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? 'border-l-3 border-[var(--primary)] bg-[var(--secondary)]/30 text-[var(--foreground)] font-semibold'
                          : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface)]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* COMPANION SECTION */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              Companion
            </div>
            <nav className="space-y-1">
              {companionNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-r-lg text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? 'border-l-3 border-[var(--primary)] bg-[var(--secondary)]/30 text-[var(--foreground)] font-semibold'
                          : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface)]'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[10px] font-medium bg-[var(--secondary)]/40 text-[var(--foreground)] rounded border border-[var(--secondary)]">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Section: Settings & User Profile */}
        <div className="p-3 border-t border-[var(--border)] space-y-2 bg-[var(--surface)]/50">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'border-l-3 border-[var(--primary)] bg-[var(--secondary)]/30 text-[var(--foreground)] font-semibold'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface)]'
              }`
            }
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Settings</span>
          </NavLink>

          <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar name={userName} size="sm" status="online" />
              <div className="min-w-0 flex flex-col">
                <span className="text-xs font-semibold text-[var(--foreground)] truncate">
                  {userName}
                </span>
                {userEmail && (
                  <span className="text-[10px] text-[var(--muted-foreground)] truncate">
                    {userEmail}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              className="p-1.5 text-[var(--muted-foreground)] hover:text-[var(--coral)] hover:bg-[var(--coral)]/10 rounded-md transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
