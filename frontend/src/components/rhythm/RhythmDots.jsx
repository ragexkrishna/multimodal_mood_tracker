import React from 'react';

export default function RhythmDots({ days = [] }) {
  // Sample default week if none provided
  const weekDays = days.length > 0 ? days : [
    { label: 'M', completed: true },
    { label: 'T', completed: true },
    { label: 'W', completed: false }, // Missed day
    { label: 'T', completed: true },
    { label: 'F', completed: true },
    { label: 'S', completed: true },
    { label: 'S', completed: true, isToday: true },
  ];

  const hasMissed = weekDays.some((d) => !d.completed);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        {weekDays.map((d, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-200 ${
                d.isToday
                  ? 'bg-[var(--glow)] text-[var(--foreground)] ring-2 ring-[var(--primary)] font-bold shadow-xs'
                  : d.completed
                  ? 'bg-[var(--secondary)]/80 text-[var(--foreground)] border border-[var(--secondary)]'
                  : 'bg-[var(--surface-elevated)] text-[var(--muted-foreground)] border border-[var(--border)]'
              }`}
              title={`${d.label}: ${d.completed ? 'Completed' : 'Paused'}`}
            >
              {d.label}
            </div>
          </div>
        ))}
      </div>

      {hasMissed && (
        <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed text-center">
          You paused for a bit — that's alright. Pick back up whenever you're ready.
        </p>
      )}
    </div>
  );
}
