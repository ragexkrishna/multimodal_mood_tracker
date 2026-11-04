import React, { useEffect, useState } from 'react';
import { Waves, X } from 'lucide-react';

export default function NudgeToast({
  message = "A quiet moment for a check-in, whenever you're ready.",
  visible = true,
  onClose,
}) {
  const [show, setShow] = useState(visible);

  useEffect(() => {
    setShow(visible);
    if (visible) {
      const timer = setTimeout(() => {
        setShow(false);
        if (onClose) onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!show) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-[var(--surface-elevated)] border border-[var(--border)] rounded-xl p-3.5 shadow-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative p-2 bg-[var(--secondary)]/40 text-[var(--primary)] rounded-lg shrink-0">
            <Waves className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--secondary)] ring-2 ring-[var(--surface-elevated)]" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-[var(--foreground)] leading-snug">
            {message}
          </p>
        </div>

        <button
          onClick={() => {
            setShow(false);
            if (onClose) onClose();
          }}
          className="p-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] rounded-md transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
