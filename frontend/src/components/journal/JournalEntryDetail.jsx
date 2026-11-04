/**
 * JournalEntryDetail.jsx
 * Full entry detail panel. Shows the complete text, date, and action buttons.
 * Edit is marked as unavailable (backend doesn't support PUT/PATCH).
 * Delete opens the confirmation dialog.
 */
import React, { useEffect } from 'react';
import { X, Trash2, Edit3, Info } from 'lucide-react';
import Button from '../ui/Button';
import { formatJournalDate, wordCount } from './journalUtils';

export default function JournalEntryDetail({ entry, onClose, onDelete }) {
  // Escape key closes detail
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!entry) return null;

  const dateLabel = formatJournalDate(entry.date);
  const words = wordCount(entry.entry);

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Detail header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
      >
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest mb-0.5"
            style={{ color: 'var(--muted-foreground)' }}
          >
            Journal Entry
          </p>
          <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
            {dateLabel}
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close entry"
          className="p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--muted-foreground)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Entry text */}
      <div className="px-6 py-6">
        <p
          className="text-[15px] leading-[1.85] whitespace-pre-wrap"
          style={{ color: 'var(--foreground)' }}
        >
          {entry.entry}
        </p>
      </div>

      {/* Footer */}
      <div
        className="px-6 py-4 border-t flex items-center justify-between gap-4"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
      >
        <span
          className="text-[11px]"
          style={{ color: 'var(--muted-foreground)' }}
        >
          {words} word{words !== 1 ? 's' : ''}
        </span>

        <div className="flex items-center gap-2">
          {/* Edit — not supported by backend, shown as disabled */}
          <button
            disabled
            title="Editing entries is not available yet"
            aria-disabled="true"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border opacity-40 cursor-not-allowed"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--muted-foreground)',
              background: 'var(--surface)',
            }}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit
          </button>

          {/* Delete */}
          <Button
            variant="danger"
            size="sm"
            icon={Trash2}
            onClick={() => onDelete(entry)}
            aria-label="Delete this journal entry"
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Edit unavailable note */}
      <div
        className="px-6 pb-4 flex items-center gap-1.5 text-[11px]"
        style={{ color: 'var(--muted-foreground)' }}
      >
        <Info className="w-3 h-3 shrink-0" />
        Editing is coming in a future update. Your entry is safe as written.
      </div>
    </div>
  );
}
