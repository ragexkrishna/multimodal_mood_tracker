import React from 'react';

export default function IconButton({
  icon: Icon,
  label,
  onClick,
  variant = 'ghost',
  className = '',
  active = false,
  ...props
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`p-2 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-elevated)] transition-colors duration-150 cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] ${
        active ? 'bg-[var(--secondary)]/30 text-[var(--primary-dark)] border border-[var(--secondary)]' : ''
      } ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" />}
    </button>
  );
}
