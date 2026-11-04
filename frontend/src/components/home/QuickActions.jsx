import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import { CheckSquare, BookOpen, Waves, Wind } from 'lucide-react';

const ACTIONS = [
  {
    id: 'checkin',
    label: 'Check In',
    desc: 'Understand how you feel',
    icon: CheckSquare,
    route: '/check-in',
    accent: 'var(--primary)',
    bg: 'color-mix(in srgb, var(--secondary) 25%, transparent)',
    border: 'color-mix(in srgb, var(--primary) 25%, transparent)',
  },
  {
    id: 'journal',
    label: 'Write a Journal',
    desc: 'Reflect in private',
    icon: BookOpen,
    route: '/journal',
    accent: 'var(--coral)',
    bg: 'color-mix(in srgb, var(--coral) 12%, transparent)',
    border: 'color-mix(in srgb, var(--coral) 25%, transparent)',
  },
  {
    id: 'ai',
    label: 'MindFulMate',
    desc: 'Talk things through',
    icon: Waves,
    route: '/ai',
    accent: 'var(--lavender)',
    bg: 'color-mix(in srgb, var(--lavender) 18%, transparent)',
    border: 'color-mix(in srgb, var(--lavender) 35%, transparent)',
  },
  {
    id: 'wellness',
    label: 'Find Your Calm',
    desc: 'Guided practices',
    icon: Wind,
    route: '/wellness',
    accent: 'var(--primary-dark)',
    bg: 'color-mix(in srgb, var(--secondary) 20%, transparent)',
    border: 'color-mix(in srgb, var(--secondary) 40%, transparent)',
  },
];

/**
 * QuickActions
 *
 * 4-card grid of primary navigation actions.
 * Each card is a keyboard-accessible button with an icon, label, and
 * short description.
 */
export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-[var(--foreground)]">Quick Actions</h3>
        <span className="text-xs text-[var(--muted-foreground)]">Where would you like to go?</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ACTIONS.map(({ id, label, desc, icon: Icon, route, accent, bg, border }) => (
          <button
            key={id}
            type="button"
            onClick={() => navigate(route)}
            aria-label={`${label} — ${desc}`}
            className="group flex flex-col items-start gap-3 p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)] focus-visible:outline-offset-2 hover:-translate-y-0.5 active:translate-y-0"
            style={{
              background: bg,
              borderColor: border,
            }}
          >
            <div
              className="p-2 rounded-xl transition-transform duration-200 group-hover:scale-105"
              style={{ background: 'color-mix(in srgb, var(--surface) 70%, transparent)' }}
            >
              <Icon
                className="w-5 h-5"
                style={{ color: accent }}
                aria-hidden="true"
              />
            </div>
            <div>
              <div
                className="text-sm font-semibold leading-tight"
                style={{ color: 'var(--foreground)' }}
              >
                {label}
              </div>
              <div
                className="text-[11px] mt-0.5 leading-snug"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {desc}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
