/**
 * DeleteEntryDialog.jsx
 * Calm inline confirmation before deleting a journal entry.
 * Soft wording — avoids alarming language.
 * Keyboard accessible: Escape cancels.
 */
import React, { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import Button from '../ui/Button';

// Tailwind-compatible secondary button styles matching Button component
const KEEP_BTN_CLASSES =
  'inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium rounded-md gap-1.5 transition-all duration-150 cursor-pointer ' +
  'bg-[var(--surface)] text-[var(--primary-dark)] border border-[var(--primary-dark)]/35 ' +
  'hover:bg-[var(--surface-elevated)] shadow-xs focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2 ' +
  'disabled:opacity-40 disabled:cursor-not-allowed';

export default function DeleteEntryDialog({ isOpen, onCancel, onConfirm, deleting, error }) {
  const cancelBtnRef = useRef(null);

  // Focus "Keep Entry" by default when dialog opens
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => cancelBtnRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Escape closes dialog
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
    >
      <div
        className="w-full max-w-sm rounded-2xl border p-6 shadow-xl"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <h2
          id="delete-dialog-title"
          className="text-base font-semibold mb-2"
          style={{ color: 'var(--foreground)' }}
        >
          Delete this reflection?
        </h2>

        <p
          id="delete-dialog-desc"
          className="text-sm mb-6 leading-relaxed"
          style={{ color: 'var(--muted-foreground)' }}
        >
          This entry will be removed from your journal. This can't be undone.
        </p>

        {error && (
          <p
            className="text-sm mb-4 px-3 py-2 rounded-xl"
            style={{
              background: 'color-mix(in srgb, var(--coral) 10%, transparent)',
              color: 'var(--foreground)',
              border: '1px solid color-mix(in srgb, var(--coral) 25%, transparent)',
            }}
          >
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className={KEEP_BTN_CLASSES}
          >
            Keep Entry
          </button>

          <Button
            variant="danger"
            size="sm"
            icon={deleting ? Loader2 : undefined}
            onClick={onConfirm}
            disabled={deleting}
            aria-label="Confirm delete journal entry"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}
