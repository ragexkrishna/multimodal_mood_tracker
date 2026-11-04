import React from 'react';

const variants = {
  seafoam: 'bg-[var(--secondary)]/40 text-[var(--foreground)] border-[var(--secondary)]/60',
  teal: 'bg-[var(--primary)]/15 text-[var(--primary-dark)] border-[var(--primary)]/30',
  coral: 'bg-[var(--coral)]/15 text-[var(--foreground)] border-[var(--coral)]/30',
  lavender: 'bg-[var(--lavender)]/25 text-[var(--foreground)] border-[var(--lavender)]/40',
  neutral: 'bg-[var(--surface-elevated)] text-[var(--muted-foreground)] border-[var(--border)]',
};

export default function Badge({
  children,
  variant = 'teal',
  className = '',
  dot = false,
  confidence,
  icon: Icon,
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        variants[variant] || variants.teal
      } ${className}`}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-[var(--primary-dark)]"
        />
      )}
      {Icon && <Icon className="w-3 h-3" />}
      {children}
      {confidence && <span className="font-semibold ml-0.5">{confidence}% confidence</span>}
    </span>
  );
}
