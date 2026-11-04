/**
 * JournalEntryCard.jsx
 * Calm card for a single past journal entry in the list.
 * Shows date, time, and short preview. Click to open detail.
 */
import React from 'react';
import { formatJournalDate, getExcerpt } from './journalUtils';

export default function JournalEntryCard({ entry, onClick }) {
  const dateLabel = formatJournalDate(entry.date);
  const preview = getExcerpt(entry.entry, 130);

  return (
    <button
      type="button"
      onClick={() => onClick(entry)}
      aria-label={`Open journal entry from ${dateLabel}`}
      className="w-full text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
      style={{
        background: 'var(--background)',
        borderColor: 'var(--border)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--primary) 40%, transparent)';
        e.currentTarget.style.background = 'color-mix(in srgb, var(--secondary) 8%, var(--background))';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.background = 'var(--background)';
      }}
    >
      {/* Date */}
      <p
        className="text-[11px] font-semibold uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {dateLabel}
      </p>

      {/* Preview text */}
      <p
        className="text-sm leading-relaxed"
        style={{ color: 'var(--foreground)' }}
      >
        {preview || (
          <span style={{ color: 'var(--muted-foreground)', fontStyle: 'italic' }}>
            (empty entry)
          </span>
        )}
      </p>
    </button>
  );
}
