/**
 * ImmediateSupportCard.jsx
 * The most visible section on the Support page.
 * Calm but clear — uses Coral accent, not alarming red.
 * Crisis numbers come ONLY from the verified backend (crisis prop).
 * If crisis is null (still loading), shows a safe generic message.
 */
import React from 'react';
import { Heart, PhoneCall, Users } from 'lucide-react';

export default function ImmediateSupportCard({ crisis }) {
  // Only display numbers that actually came from the backend
  const hasNumbers = crisis && (crisis.icall || crisis.vandrevala || crisis.nimhans);

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        background: 'color-mix(in srgb, var(--coral) 7%, var(--surface))',
        borderColor: 'color-mix(in srgb, var(--coral) 30%, transparent)',
        boxShadow: 'var(--shadow-card)',
      }}
      role="region"
      aria-label="Immediate support"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          style={{ background: 'color-mix(in srgb, var(--coral) 18%, transparent)' }}
        >
          <Heart className="w-5 h-5" style={{ color: 'var(--coral)' }} />
        </div>
        <h2 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          Need immediate support?
        </h2>
      </div>

      <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--muted-foreground)' }}>
        If you feel that you may be in immediate danger, or may hurt yourself or
        someone else, please seek immediate help from local emergency services or
        reach out to a trusted person now.
      </p>

      {/* Verified helpline numbers — only shown when loaded from backend */}
      {hasNumbers && (
        <div className="mb-5 space-y-2">
          {crisis.icall && (
            <a
              href={`tel:${crisis.icall}`}
              className="flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
                textDecoration: 'none',
              }}
              aria-label={`Call iCall: ${crisis.icall}`}
            >
              <PhoneCall className="w-4 h-4 shrink-0" style={{ color: 'var(--primary-dark)' }} />
              <span>
                <span className="font-semibold">iCall</span>{' '}
                <span style={{ color: 'var(--muted-foreground)' }}>Counselling Helpline · </span>
                {crisis.icall}
              </span>
            </a>
          )}
          {crisis.vandrevala && (
            <a
              href={`tel:${crisis.vandrevala}`}
              className="flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
                textDecoration: 'none',
              }}
              aria-label={`Call Vandrevala Foundation: ${crisis.vandrevala}`}
            >
              <PhoneCall className="w-4 h-4 shrink-0" style={{ color: 'var(--primary-dark)' }} />
              <span>
                <span className="font-semibold">Vandrevala Foundation</span>{' '}
                <span style={{ color: 'var(--muted-foreground)' }}>24/7 · </span>
                {crisis.vandrevala}
              </span>
            </a>
          )}
          {crisis.nimhans && (
            <a
              href={`tel:${crisis.nimhans}`}
              className="flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
                textDecoration: 'none',
              }}
              aria-label={`Call Nimhans Connect: ${crisis.nimhans}`}
            >
              <PhoneCall className="w-4 h-4 shrink-0" style={{ color: 'var(--primary-dark)' }} />
              <span>
                <span className="font-semibold">Nimhans Connect</span>{' '}
                <span style={{ color: 'var(--muted-foreground)' }}>Free Government · </span>
                {crisis.nimhans}
              </span>
            </a>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        {crisis?.emergency && (
          <a
            href={`tel:${crisis.emergency}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--coral)]"
            style={{ background: 'var(--coral)', color: '#fff', textDecoration: 'none' }}
          >
            <PhoneCall className="w-4 h-4" />
            Emergency Help · {crisis.emergency}
          </a>
        )}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border cursor-default"
          style={{
            borderColor: 'color-mix(in srgb, var(--coral) 30%, transparent)',
            color: 'var(--foreground)',
            background: 'var(--surface)',
          }}
        >
          <Users className="w-4 h-4" style={{ color: 'var(--primary-dark)' }} />
          Talk to Someone You Trust
        </div>
      </div>
    </div>
  );
}
