import React from 'react';
import { Check } from 'lucide-react';

const FEELING_OPTIONS = [
  'Calm',
  'Happy',
  'Anxious',
  'Sad',
  'Tired',
  'Angry',
  'Overwhelmed',
  'Motivated',
  'Lonely',
  'Hopeful',
];

export default function FeelingChips({ selectedFeelings = [], onToggle }) {
  return (
    <div className="space-y-3 pt-4 border-t border-[var(--border)]">
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          What feels strongest right now?
        </h3>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
          Select all that resonate with you right now (optional).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FEELING_OPTIONS.map((feeling) => {
          const isSelected = selectedFeelings.includes(feeling);

          return (
            <button
              key={feeling}
              type="button"
              onClick={() => onToggle(feeling)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-1 ${
                isSelected
                  ? 'bg-[var(--secondary)]/60 text-[var(--primary-dark)] border-[var(--primary)] font-semibold shadow-2xs'
                  : 'bg-[var(--surface-elevated)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--foreground)]'
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 text-[var(--primary-dark)]" />}
              <span>{feeling}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
