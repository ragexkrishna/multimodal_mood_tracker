/**
 * RecentCheckIns.jsx
 * Clean list of recent check-in entries — real data only.
 * Does NOT expose raw recordings or images.
 */
import React from 'react';
import { Smile, BookOpen, Mic, Clock } from 'lucide-react';
import { MOOD_LABEL, MOOD_COLOR } from './useMoodHistory';

const SIGNAL_ICONS = {
  self_report: Smile,
  text: BookOpen,
  voice: Mic,
};

function formatTimestamp(timestamp) {
  if (!timestamp) return '';
  try {
    const d = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday =
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();

    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    if (isToday) return `Today · ${time}`;
    if (isYesterday) return `Yesterday · ${time}`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ` · ${time}`;
  } catch {
    return timestamp;
  }
}

function signalLabel(signal) {
  const map = {
    self_report: 'Self-report',
    text: 'Reflection',
    voice: 'Voice',
    facial: 'Facial',
  };
  return map[signal] ?? signal;
}

function CheckInEntry({ entry }) {
  const moodLabel = MOOD_LABEL[entry.mood] ?? entry.mood ?? 'Neutral';
  const moodColor = MOOD_COLOR[entry.mood] ?? 'var(--primary)';
  const signals = entry.signals_used ?? ['self_report'];

  return (
    <div
      className="flex items-start gap-3 p-3.5 rounded-xl border transition-colors duration-150"
      style={{
        background: 'var(--background)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Mood indicator dot */}
      <div
        className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center mt-0.5"
        style={{
          background: `color-mix(in srgb, ${moodColor} 15%, transparent)`,
          border: `1.5px solid color-mix(in srgb, ${moodColor} 35%, transparent)`,
        }}
      >
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: moodColor }}
        />
      </div>

      <div className="flex-1 min-w-0">
        {/* Timestamp */}
        <div
          className="flex items-center gap-1 text-[11px] mb-0.5"
          style={{ color: 'var(--muted-foreground)' }}
        >
          <Clock className="w-3 h-3 shrink-0" />
          {formatTimestamp(entry.timestamp)}
        </div>

        {/* Mood label */}
        <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
          {moodLabel}
        </p>

        {/* Signals */}
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {signals.map((s) => {
            const Icon = SIGNAL_ICONS[s] ?? Smile;
            return (
              <span
                key={s}
                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full"
                style={{
                  background: 'color-mix(in srgb, var(--secondary) 20%, transparent)',
                  color: 'var(--primary-dark)',
                  border: '1px solid color-mix(in srgb, var(--primary) 20%, transparent)',
                }}
              >
                <Icon className="w-2.5 h-2.5" />
                {signalLabel(s)}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function RecentCheckIns({ history, limit = 10 }) {
  const visible = history.slice(0, limit);

  if (!visible.length) return null;

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          Recent Check-Ins
        </h3>
        <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          {history.length > limit ? `Showing ${limit} of ${history.length}` : `${history.length} total`}
        </span>
      </div>

      <div className="space-y-2.5">
        {visible.map((entry, i) => (
          <CheckInEntry key={entry.timestamp ?? i} entry={entry} />
        ))}
      </div>

      <p
        className="text-[11px] mt-4 pt-4 border-t"
        style={{ color: 'var(--muted-foreground)', borderColor: 'var(--border)' }}
      >
        Raw recordings and camera images are never stored here. AI estimate · Not a medical diagnosis.
      </p>
    </div>
  );
}
