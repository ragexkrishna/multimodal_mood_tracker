/**
 * SettingsToggle.jsx
 * Accessible toggle switch for boolean preferences stored in localStorage.
 * Announces state changes to screen readers via aria-checked.
 */
import React from 'react';

export default function SettingsToggle({
  id,
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <label
          htmlFor={id}
          className="text-sm font-medium cursor-pointer"
          style={{ color: 'var(--foreground)' }}
        >
          {label}
        </label>
        {description && (
          <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
            {description}
          </p>
        )}
      </div>

      {/* Custom toggle */}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        style={{
          background: checked
            ? 'var(--primary-dark)'
            : 'color-mix(in srgb, var(--foreground) 20%, transparent)',
        }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
          style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
