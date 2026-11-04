/**
 * MoodMix.jsx
 * Shows the distribution of actual recorded moods from check-in history.
 * Simple, clean bar visualization using only CSS (no extra charting library dependency).
 */
import React from 'react';
import { PieChart } from 'lucide-react';
import { MOOD_LABEL, MOOD_COLOR } from './useMoodHistory';

const MOOD_ORDER = ['happy', 'neutral', 'sad'];

export default function MoodMix({ moodDistribution, totalEntries }) {
  const hasData = totalEntries > 0;

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center gap-2 mb-5">
        <PieChart className="w-4 h-4" style={{ color: 'var(--primary)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          Your Mood Mix
        </h3>
      </div>

      {!hasData ? (
        <p className="text-sm text-center py-6" style={{ color: 'var(--muted-foreground)' }}>
          Complete a few check-ins to see your mood mix.
        </p>
      ) : (
        <div className="space-y-4">
          {MOOD_ORDER.map((mood) => {
            const count = moodDistribution[mood] ?? 0;
            if (count === 0) return null;
            const pct = Math.round((count / totalEntries) * 100);
            const color = MOOD_COLOR[mood] ?? 'var(--primary)';
            const label = MOOD_LABEL[mood] ?? mood;

            return (
              <div key={mood}>
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--foreground)' }}
                  >
                    {label}
                  </span>
                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    {pct}%
                  </span>
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ background: 'var(--border)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: color,
                    }}
                  />
                </div>
              </div>
            );
          })}

          <p
            className="text-[11px] pt-2 border-t"
            style={{
              color: 'var(--muted-foreground)',
              borderColor: 'var(--border)',
            }}
          >
            Based on {totalEntries} recorded check-in{totalEntries !== 1 ? 's' : ''} ·
            AI estimate · Not a medical diagnosis
          </p>
        </div>
      )}
    </div>
  );
}
