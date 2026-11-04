/**
 * PrivacyModal.jsx
 * "About Your Privacy" information modal.
 * Uses plain language — no legal jargon, no unsupported claims.
 * Only describes what the implementation actually does.
 */
import React, { useEffect, useRef } from 'react';
import { X, Shield } from 'lucide-react';

const SECTIONS = [
  {
    title: 'What you choose to share',
    body: 'MindFul only receives the information you explicitly provide during a check-in. You can complete a check-in using text only — voice and camera are always optional.',
  },
  {
    title: 'How check-ins work',
    body: 'When you submit a check-in, your self-reported mood, any reflection text, and any optional voice or camera signals are sent to MindFul\'s backend to generate an emotional wellness estimate. This estimate is stored in your account for the My Mood page.',
  },
  {
    title: 'Voice and camera',
    body: 'Voice analysis processes your recording to estimate an emotional signal. Camera analysis uses a single captured frame. Both are optional — you can skip them at any time. MindFul does not stream or continuously record your camera or microphone.',
  },
  {
    title: 'Your journal',
    body: 'Journal entries are private and associated with your account. MindFul does not automatically share them with support providers, AI services, or other users. You can delete individual entries from the Journal page.',
  },
  {
    title: 'AI conversations',
    body: 'Messages you send in the MindFul AI companion are processed to generate a supportive response. Conversation history is held only in your browser session and is not permanently stored between sessions.',
  },
  {
    title: 'What MindFul is not',
    body: 'MindFul is not a medical diagnostic service, therapist, or crisis service. Wellness estimates are AI-generated and should not be treated as medical advice. Always consult a qualified professional for clinical concerns.',
  },
];

export default function PrivacyModal({ isOpen, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => closeRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.40)', backdropFilter: 'blur(5px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl flex flex-col max-h-[85vh]"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b shrink-0"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
            >
              <Shield className="w-4 h-4" style={{ color: 'var(--primary-dark)' }} />
            </div>
            <h2
              id="privacy-modal-title"
              className="text-sm font-semibold"
              style={{ color: 'var(--foreground)' }}
            >
              About Your Privacy
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close privacy information"
            className="p-1.5 rounded-lg cursor-pointer transition-colors"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
            Here's a plain-language explanation of how MindFul uses your information.
            We only describe what the application actually does — no unsupported claims.
          </p>

          {SECTIONS.map((sec) => (
            <div key={sec.title}>
              <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
                {sec.title}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t shrink-0" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors"
            style={{ background: 'var(--primary-dark)', color: '#fff' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
