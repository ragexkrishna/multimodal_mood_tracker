/**
 * SettingsSection.jsx
 * Reusable section wrapper with a title, optional icon, and optional subtitle.
 * Used throughout SettingsPage to keep visual consistency.
 */
import React from 'react';

export default function SettingsSection({ title, subtitle, icon: Icon, children, id }) {
  return (
    <section
      id={id}
      className="rounded-2xl border overflow-hidden"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
    >
      {/* Section header */}
      <div
        className="px-6 py-4 border-b flex items-center gap-3"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
      >
        {Icon && (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)' }}
          >
            <Icon className="w-4 h-4" style={{ color: 'var(--primary-dark)' }} />
          </div>
        )}
        <div>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Section body */}
      <div className="px-6 py-5">
        {children}
      </div>
    </section>
  );
}
