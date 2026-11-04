import React from 'react';

export default function PageHeader({
  title,
  subtitle,
  badge,
  action,
  className = '',
}) {
  return (
    <div className={`mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[var(--border)] ${className}`}>
      <div>
        <div className="flex items-center gap-3 mb-1.5">
          <h1 className="text-[28px] leading-[1.25] font-semibold text-[var(--foreground)] tracking-tight">
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className="text-[15px] leading-[1.6] text-[var(--muted-foreground)] font-normal max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex items-center gap-3 shrink-0">{action}</div>}
    </div>
  );
}
