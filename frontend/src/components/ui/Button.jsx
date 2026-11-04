import React from 'react';

const variants = {
  primary: 'bg-[var(--primary-dark)] text-white hover:opacity-92 active:opacity-98 border border-transparent shadow-sm',
  secondary: 'bg-[var(--surface)] text-[var(--primary-dark)] border border-[var(--primary-dark)]/35 hover:bg-[var(--surface-elevated)] shadow-xs',
  ghost: 'bg-transparent text-[var(--foreground)] hover:bg-[var(--surface-elevated)] border border-transparent',
  danger: 'bg-[var(--coral)] text-white hover:opacity-90 border border-transparent shadow-xs',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs font-medium rounded-md gap-1.5',
  md: 'px-4 py-2 text-sm font-medium rounded-lg gap-2',
  lg: 'px-5 py-2.5 text-base font-semibold rounded-lg gap-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-sans transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2 ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {Icon && <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />}
      {children}
    </button>
  );
}
