/**
 * TodaysTideSummary.jsx
 * Shows today's most recent check-in result at the top of the My Mood page.
 * Falls back to a "no check-in yet" prompt if there is no entry today.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Waves, ArrowRight, Info } from 'lucide-react';
import Button from '../ui/Button';
import { MOOD_COLOR, MOOD_LABEL } from './useMoodHistory';

function formatSignals(signals = []) {
  if (!signals.length) return 'Self-report';
  return signals
    .map((s) => {
      if (s === 'self_report') return 'Self-report';
      if (s === 'text') return 'Reflection';
      if (s === 'voice') return 'Voice';
      if (s === 'facial') return 'Facial';
      return s;
    })
    .join(' · ');
}

function formatTime(timestamp) {
  if (!timestamp) return '';
  try {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function TodaysTideSummary({ todayEntry }) {
  const navigate = useNavigate();

  // --- No check-in today ---
  if (!todayEntry) {
    return (
      <div
        className="rounded-2xl border p-6 flex flex-col sm:flex-row items-center gap-5"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center border-2 border-dashed"
          style={{
            borderColor: 'color-mix(in srgb, var(--primary) 40%, transparent)',
            background: 'color-mix(in srgb, var(--secondary) 20%, transparent)',
          }}
        >
          <Waves
            className="w-6 h-6"
            style={{ color: 'var(--muted-foreground)' }}
          />
        </div>

        <div className="flex-1 text-center sm:text-left">
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: 'var(--muted-foreground)' }}
          >
            Today's Tide
          </p>
          <p className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
            No check-in yet today.
          </p>
          <p className="text-sm mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
            Take a moment to notice how you're feeling.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={ArrowRight}
          onClick={() => navigate('/check-in')}
        >
          Start Check-In
        </Button>
      </div>
    );
  }

  // --- Has a check-in today ---
  const moodLabel = MOOD_LABEL[todayEntry.mood] ?? todayEntry.mood ?? 'Neutral';
  const moodColor = MOOD_COLOR[todayEntry.mood] ?? 'var(--primary)';
  const timeStr = formatTime(todayEntry.timestamp);
  const signalsStr = formatSignals(todayEntry.signals_used);

  const moodPhrase =
    todayEntry.mood === 'happy'
      ? 'Feeling balanced'
      : todayEntry.mood === 'sad'
      ? 'Feeling a little low'
      : 'Feeling neutral';

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Mood orb */}
        <div
          className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center"
          style={{
            background: `color-mix(in srgb, ${moodColor} 18%, transparent)`,
            border: `2px solid color-mix(in srgb, ${moodColor} 40%, transparent)`,
          }}
        >
          <Waves className="w-6 h-6" style={{ color: moodColor }} />
        </div>

        <div className="flex-1 min-w-0">
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: 'var(--muted-foreground)' }}
          >
            Today's Tide
          </p>
          <p className="text-xl font-semibold" style={{ color: 'var(--foreground)' }}>
            {moodPhrase}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
            {/* Mood badge */}
            <span
              className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
              style={{
                background: `color-mix(in srgb, ${moodColor} 14%, transparent)`,
                color: moodColor,
                border: `1px solid color-mix(in srgb, ${moodColor} 30%, transparent)`,
              }}
            >
              {moodLabel}
            </span>

            {/* Time */}
            {timeStr && (
              <span
                className="text-xs"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Completed at {timeStr}
              </span>
            )}

            {/* Signals */}
            <span
              className="text-xs"
              style={{ color: 'var(--muted-foreground)' }}
            >
              via {signalsStr}
            </span>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div
        className="flex items-center gap-1.5 mt-4 pt-4 border-t text-[11px]"
        style={{
          borderColor: 'var(--border)',
          color: 'var(--muted-foreground)',
        }}
      >
        <Info className="w-3 h-3 shrink-0" />
        AI estimate · Not a medical diagnosis
      </div>
    </div>
  );
}
