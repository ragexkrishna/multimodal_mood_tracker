import React from 'react';
import Card from '../ui/Card';
import { Waves } from 'lucide-react';

/**
 * RhythmDot — a single day's indicator.
 * Uses tide-mark metaphor (full/empty circle) instead of gamification.
 */
function RhythmDot({ day, filled, isToday }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200"
        style={
          filled
            ? {
                background: isToday
                  ? 'var(--primary-dark)'
                  : 'color-mix(in srgb, var(--secondary) 55%, transparent)',
                border: '2px solid var(--primary)',
              }
            : {
                background: 'transparent',
                border: `2px solid ${isToday ? 'var(--primary)' : 'var(--border)'}`,
              }
        }
        aria-label={`${day} — ${filled ? 'checked in' : 'no check-in'}`}
      >
        {filled && (
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: isToday ? 'white' : 'var(--primary-dark)' }}
          />
        )}
      </div>
      <span
        className="text-[10px] font-medium"
        style={{ color: isToday ? 'var(--primary-dark)' : 'var(--muted-foreground)' }}
      >
        {day}
      </span>
    </div>
  );
}

/**
 * YourRhythm
 *
 * Displays a 7-day activity rhythm using a tide-mark visual metaphor.
 * Deliberately avoids gamification language: no streaks, points, or badges.
 * Uses supportive, non-judgmental copy.
 *
 * Props (all optional — for future API integration):
 *   days       — array of { label, completed, isToday }
 *   isLoading  — boolean
 */
export default function YourRhythm({
  days = [],
  isLoading = false,
}) {
  const completedCount = days.filter((d) => d.completed).length;
  const hasAnyActivity = completedCount > 0;

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="p-1.5 rounded-md"
          style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
        >
          <Waves className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
        </div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Your Rhythm</h3>
      </div>

      {/* Supportive subtext */}
      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed mb-4">
        {hasAnyActivity
          ? `${completedCount} of ${days.length} days this week — keep going at your own pace.`
          : 'Build your rhythm gently. Regular check-ins can help you notice patterns over time.'}
      </p>

      {/* 7-day dots */}
      {isLoading ? (
        <div className="flex gap-2 animate-pulse">
          {Array(7).fill(0).map((_, i) => (
            <div
              key={i}
              className="w-7 h-7 rounded-full bg-[var(--border)]"
            />
          ))}
        </div>
      ) : (
        <div
          className="flex items-center justify-between"
          role="list"
          aria-label="Weekly check-in rhythm"
        >
          {days.map((d) => (
            <div key={d.label} role="listitem">
              <RhythmDot
                day={d.label}
                filled={d.completed}
                isToday={!!d.isToday}
              />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
