/**
 * JournalEditor.jsx
 * The warm writing surface for composing a new journal entry.
 * - Large, comfortable textarea
 * - Draft autosave status indicator (local only, not server-synced)
 * - Character/word count
 * - Clear separation of "draft saved locally" vs "permanently saved"
 */
import React, { useEffect, useRef } from 'react';
import { X, Save, Cloud, CloudOff, Loader2, Info } from 'lucide-react';
import Button from '../ui/Button';
import { wordCount } from './journalUtils';

// ── Save status indicator ─────────────────────────────────────────────────────
function SaveStatusBadge({ status }) {
  if (status === 'idle') return null;

  const states = {
    saving: {
      icon: <Loader2 className="w-3 h-3 animate-spin" />,
      text: 'Saving draft…',
      color: 'var(--muted-foreground)',
    },
    draft: {
      icon: <Cloud className="w-3 h-3" />,
      text: 'Draft saved',
      color: 'var(--primary-dark)',
    },
    saved: {
      icon: <Cloud className="w-3 h-3" />,
      text: 'Entry saved',
      color: 'var(--primary-dark)',
    },
    error: {
      icon: <CloudOff className="w-3 h-3" />,
      text: 'Not saved',
      color: 'var(--coral)',
    },
  };

  const s = states[status];
  if (!s) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-medium"
      style={{ color: s.color }}
    >
      {s.icon}
      {s.text}
    </span>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function JournalEditor({
  content,
  onChange,
  onSave,
  onCancel,
  onDiscard,
  saveStatus,
  saveError,
  isSaving,
}) {
  const textareaRef = useRef(null);
  const words = wordCount(content);
  const chars = content.length;
  const hasDraft = content.trim().length > 0;

  // Focus textarea when editor opens
  useEffect(() => {
    const t = setTimeout(() => textareaRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  // Escape key → cancel
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  const now = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Editor top bar */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
      >
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-0.5"
            style={{ color: 'var(--muted-foreground)' }}
          >
            New Entry
          </p>
          <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
            {now}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SaveStatusBadge status={saveStatus} />
          <button
            onClick={onCancel}
            aria-label="Close editor"
            className="p-1.5 rounded-lg transition-colors cursor-pointer"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Writing surface */}
      <div className="px-6 pt-5 pb-3">
        <label htmlFor="journal-editor" className="sr-only">
          Journal entry content
        </label>
        <textarea
          id="journal-editor"
          ref={textareaRef}
          value={content}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write freely. There are no right or wrong words here…"
          rows={12}
          aria-label="Write your journal entry"
          className="w-full resize-none bg-transparent text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none leading-[1.85] text-[15px]"
          style={{ fontFamily: 'inherit', caretColor: 'var(--primary-dark)' }}
        />
      </div>

      {/* Error message */}
      {saveError && (
        <div
          className="mx-6 mb-3 px-4 py-2.5 rounded-xl text-sm flex items-start gap-2"
          style={{
            background: 'color-mix(in srgb, var(--coral) 10%, transparent)',
            border: '1px solid color-mix(in srgb, var(--coral) 30%, transparent)',
            color: 'var(--foreground)',
          }}
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--coral)' }} />
          {saveError}
        </div>
      )}

      {/* Footer bar */}
      <div
        className="flex items-center justify-between px-6 py-4 border-t gap-4"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
      >
        {/* Word / char count */}
        <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--muted-foreground)' }}>
          <span>{words} word{words !== 1 ? 's' : ''}</span>
          <span className="opacity-40">·</span>
          <span>{chars} char{chars !== 1 ? 's' : ''}</span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {hasDraft ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDiscard}
              disabled={isSaving}
            >
              Discard
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            icon={isSaving ? Loader2 : Save}
            onClick={onSave}
            disabled={!hasDraft || isSaving}
            aria-label="Save journal entry permanently"
          >
            {isSaving ? 'Saving…' : 'Save Entry'}
          </Button>
        </div>
      </div>

      {/* Local draft clarification */}
      <div
        className="px-6 pb-4 text-[11px] flex items-center gap-1.5"
        style={{ color: 'var(--muted-foreground)' }}
      >
        <Info className="w-3 h-3 shrink-0" />
        "Draft saved" means your text is stored only in this browser. Click
        "Save Entry" to save it to your journal permanently.
      </div>
    </div>
  );
}
