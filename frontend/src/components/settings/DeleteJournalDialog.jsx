/**
 * DeleteJournalDialog.jsx
 * Strong confirmation before bulk-deleting all journal entries.
 * Per-entry delete uses DELETE /api/journal/{id} from the backend.
 * Bulk delete: iterates all entries and deletes each — honest about what this does.
 */
import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import Button from '../ui/Button';

export default function DeleteJournalDialog({ isOpen, onConfirm, onCancel, isDeleting }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => cancelRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onCancel?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(5px)' }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-journal-title"
      aria-describedby="delete-journal-desc"
    >
      <div
        className="w-full max-w-sm rounded-2xl border shadow-xl p-6"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'color-mix(in srgb, var(--coral) 15%, transparent)' }}
          >
            <AlertTriangle className="w-4 h-4" style={{ color: 'var(--coral)' }} />
          </div>
          <h2
            id="delete-journal-title"
            className="text-sm font-semibold"
            style={{ color: 'var(--foreground)' }}
          >
            Delete all journal entries?
          </h2>
        </div>

        <p
          id="delete-journal-desc"
          className="text-sm leading-relaxed mb-6"
          style={{ color: 'var(--muted-foreground)' }}
        >
          This will permanently delete all of your journal entries. This action
          cannot be undone.
        </p>

        <div className="flex gap-3 justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer transition-colors disabled:opacity-40"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
              background: 'var(--surface)',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors disabled:opacity-40"
            style={{ background: 'var(--coral)', color: '#fff' }}
          >
            {isDeleting ? 'Deleting…' : 'Delete All'}
          </button>
        </div>
      </div>
    </div>
  );
}
