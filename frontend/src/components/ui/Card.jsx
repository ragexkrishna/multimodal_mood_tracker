import React from 'react';

const paddings = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'md',
  header,
  footer,
  ...props
}) {
  return (
    <div
      className={`bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-[var(--shadow-card)] overflow-hidden transition-all duration-200 ${
        hover ? 'hover:border-[var(--primary)]/40 hover:shadow-md' : ''
      } ${className}`}
      {...props}
    >
      {header && (
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-elevated)]/40">
          {header}
        </div>
      )}
      <div className={paddings[padding] || paddings.md}>{children}</div>
      {footer && (
        <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-elevated)]/40">
          {footer}
        </div>
      )}
    </div>
  );
}
