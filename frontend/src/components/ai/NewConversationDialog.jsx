/**
 * NewConversationDialog.jsx
 * Calm confirmation before clearing the conversation.
 * Accurately describes what "clear" means (frontend memory only).
 * Keyboard accessible: Escape cancels.
 */
import React, { useEffect, useRef } from 'react';

const KEEP_CLASSES =
  'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg gap-2 transition-all duration-150 cursor-pointer ' +
  'bg-[var(--surface)] text-[var(--primary-dark)] border border-[var(--primary-dark)]/35 ' +
  'hover:bg-[var(--surface-elevated)] focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2 ' +
  'disabled:opacity-40 disabled:cursor-not-allowed';

const START_CLASSES =
  'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg gap-2 transition-all duration-150 cursor-pointer ' +
  'bg-[var(--primary-dark)] text-white border border-transparent ' +
  'hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2';

export default function NewConversationDialog({ isOpen, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => cancelRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-conv-title"
      aria-describedby="new-conv-desc"
    >
      <div
        className="w-full max-w-sm rounded-2xl border p-6 shadow-xl"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <h2
          id="new-conv-title"
          className="text-base font-semibold mb-2"
          style={{ color: 'var(--foreground)' }}
        >
          Start a new conversation?
        </h2>

        <p
          id="new-conv-desc"
          className="text-sm leading-relaxed mb-6"
          style={{ color: 'var(--muted-foreground)' }}
        >
          This will clear the conversation from this screen. Your past check-ins
          and journal entries remain safe and unchanged.
        </p>

        <div className="flex items-center gap-3 justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className={KEEP_CLASSES}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={START_CLASSES}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
