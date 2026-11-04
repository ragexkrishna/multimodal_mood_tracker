import React from 'react';
import { Sun, Smile, Meh, Cloud, CloudRain } from 'lucide-react';

const MOOD_OPTIONS = [
  { id: 'great', label: 'Great', emoji: '😊', icon: Sun, color: 'var(--primary)' },
  { id: 'good', label: 'Good', emoji: '🙂', icon: Smile, color: 'var(--secondary)' },
  { id: 'okay', label: 'Okay', emoji: '😐', icon: Meh, color: 'var(--lavender)' },
  { id: 'low', label: 'Low', emoji: '😔', icon: Cloud, color: 'var(--muted-foreground)' },
  { id: 'difficult', label: 'Difficult', emoji: '😣', icon: CloudRain, color: 'var(--coral)' },
];

export default function MoodSelector({ selectedMood, onSelect }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
          How are you feeling right now?
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
          Choose what feels closest. You can always change it.
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {MOOD_OPTIONS.map((mood) => {
          const isSelected = selectedMood?.id === mood.id;
          const Icon = mood.icon;

          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => onSelect(mood)}
              aria-pressed={isSelected}
              className={`group relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-[var(--secondary)]/40 border-[var(--primary)] shadow-sm scale-[1.02]'
                  : 'bg-[var(--surface-elevated)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:-translate-y-0.5'
              }`}
            >
              <div className="relative mb-2">
                <span className="text-2xl sm:text-3xl leading-none select-none transition-transform group-hover:scale-110">
                  {mood.emoji}
                </span>
                <Icon
                  className={`w-3.5 h-3.5 absolute -bottom-1 -right-1.5 transition-opacity ${
                    isSelected ? 'opacity-100 text-[var(--primary-dark)]' : 'opacity-40 text-[var(--muted-foreground)]'
                  }`}
                />
              </div>
              <span
                className={`text-xs font-medium text-center transition-colors ${
                  isSelected ? 'text-[var(--primary-dark)] font-semibold' : 'text-[var(--foreground)]'
                }`}
              >
                {mood.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
