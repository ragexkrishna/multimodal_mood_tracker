/**
 * MoodSummary.jsx
 * Compact 3-stat summary of the user's recent rhythm.
 * Shows only what real data can support — no invented scores.
 */
import React from 'react';
import { CalendarDays, Hash, Waves } from 'lucide-react';
import { MOOD_LABEL } from './useMoodHistory';

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div
      className="flex items-start gap-3 p-4 rounded-xl border"
      style={{
        background: 'var(--background)',
        borderColor: 'var(--border)',
      }}
    >
      <div
        className="p-2 rounded-lg shrink-0"
        style={{
          background:
            'color-mix(in srgb, var(--secondary) 30%, transparent)',
          color: 'var(--primary-dark)',
        }}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
          {label}
        </p>
        <p className="text-base font-bold mt-0.5 truncate" style={{ color: 'var(--foreground)' }}>
          {value}
        </p>
        {sub && (
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

export default function MoodSummary({ history, uniqueDays, mostCommonMood }) {
  const totalEntries = history.length;

  if (totalEntries === 0) return null;

  const latestMood = history[0]?.mood ?? null;

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Waves className="w-4 h-4" style={{ color: 'var(--primary)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          Your Recent Rhythm
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          icon={Hash}
          label="Check-ins"
          value={totalEntries}
          sub={`across ${uniqueDays} day${uniqueDays !== 1 ? 's' : ''}`}
        />
        <StatCard
          icon={CalendarDays}
          label="Days Tracked"
          value={uniqueDays}
          sub="unique days with a check-in"
        />
        <StatCard
          icon={Waves}
          label="Most Frequent"
          value={mostCommonMood ? (MOOD_LABEL[mostCommonMood] ?? mostCommonMood) : '—'}
          sub="most recorded check-in mood"
        />
      </div>

      {latestMood && (
        <p className="text-xs mt-4 pt-4 border-t" style={{ color: 'var(--muted-foreground)', borderColor: 'var(--border)' }}>
          Latest recorded mood:{' '}
          <span className="font-semibold" style={{ color: 'var(--foreground)' }}>
            {MOOD_LABEL[latestMood] ?? latestMood}
          </span>
          . AI estimate · Not a medical diagnosis.
        </p>
      )}
    </div>
  );
}
