/**
 * MoodRangeSelector.jsx
 * Time-range toggle buttons for filtering the mood timeline.
 */
import React from 'react';

const RANGES = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '3m', label: '3M' },
  { key: '6m', label: '6M' },
];

export default function MoodRangeSelector({ selected, onChange }) {
  return (
    <div
      role="group"
      aria-label="Select time range"
      className="inline-flex rounded-xl overflow-hidden border"
      style={{ borderColor: 'var(--border)' }}
    >
      {RANGES.map(({ key, label }) => {
        const isActive = selected === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={isActive}
            className="px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]"
            style={{
              background: isActive
                ? 'var(--primary-dark)'
                : 'var(--surface-elevated)',
              color: isActive ? '#fff' : 'var(--muted-foreground)',
              borderRight: key !== '6m' ? '1px solid var(--border)' : 'none',
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
