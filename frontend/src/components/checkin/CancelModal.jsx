import React from 'react';
import Button from '../ui/Button';
import { AlertCircle, X } from 'lucide-react';

export default function CancelModal({ isOpen, onClose, onConfirmLeave }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-modal-title"
    >
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--coral)]/15 border border-[var(--coral)]/30 text-[var(--coral)] flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="cancel-modal-title" className="text-base font-semibold text-[var(--foreground)]">
                Leave this check-in?
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Your progress will not be saved.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
          <Button variant="ghost" size="sm" onClick={onConfirmLeave}>
            Leave
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Continue Check-In
          </Button>
        </div>
      </div>
    </div>
  );
}
