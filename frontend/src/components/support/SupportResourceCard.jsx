/**
 * SupportResourceCard.jsx
 * Card for a curated online support platform (from backend).
 * Shows: name, speciality, description, free tag, phone, and a link.
 * Never fabricates any field — only renders what the backend returns.
 */
import React from 'react';
import { ExternalLink, PhoneCall } from 'lucide-react';

export default function SupportResourceCard({ platform }) {
  const { name, speciality, description, url, phone, free, tag } = platform;

  return (
    <div
      className="rounded-2xl border p-5 flex flex-col h-full"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
              {name}
            </h3>
            {free && (
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: 'color-mix(in srgb, var(--secondary) 35%, transparent)',
                  color: 'var(--primary-dark)',
                }}
              >
                FREE
              </span>
            )}
          </div>
          <p className="text-[11px]" style={{ color: 'var(--muted-foreground)' }}>
            {speciality}
          </p>
        </div>

        {tag && (
          <span
            className="text-[10px] font-medium px-2.5 py-1 rounded-full border whitespace-nowrap shrink-0"
            style={{
              borderColor: 'color-mix(in srgb, var(--primary) 30%, transparent)',
              color: 'var(--primary-dark)',
              background: 'color-mix(in srgb, var(--primary) 8%, transparent)',
            }}
          >
            {tag}
          </span>
        )}
      </div>

      {/* Description */}
      <p
        className="text-xs leading-relaxed mb-4 flex-1"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {description}
      </p>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 mt-auto">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--primary-dark)',
              background: 'var(--surface-elevated)',
              textDecoration: 'none',
            }}
            aria-label={`Call ${name}: ${phone}`}
          >
            <PhoneCall className="w-3 h-3" />
            {phone}
          </a>
        )}
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
            style={{
              background: 'var(--primary-dark)',
              color: '#fff',
              textDecoration: 'none',
            }}
            aria-label={`Visit ${name} website (opens in new tab)`}
          >
            <ExternalLink className="w-3 h-3" />
            Visit{' '}
            <span className="sr-only">(opens in new tab)</span>
          </a>
        )}
      </div>
    </div>
  );
}
