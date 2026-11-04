/**
 * ConversationWelcome.jsx
 * Shown when there are no messages yet.
 * Provides context, warmth, and conversation starters.
 */
import React from 'react';
import { Waves } from 'lucide-react';

const SUGGESTIONS = [
  'Today felt difficult.',
  "I've been feeling overwhelmed.",
  'I want to talk about something good that happened.',
  "I don't really know how I feel.",
];

export default function ConversationWelcome({ onSuggest }) {
  return (
    <div className="flex flex-col items-center text-center px-4 py-8">
      {/* Icon */}
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
        style={{
          background: 'radial-gradient(circle at 35% 35%, color-mix(in srgb, var(--secondary) 40%, transparent), color-mix(in srgb, var(--primary) 10%, transparent))',
          border: '1.5px solid color-mix(in srgb, var(--primary) 25%, transparent)',
        }}
      >
        <Waves className="w-8 h-8" style={{ color: 'var(--primary-dark)' }} />
      </div>

      <h2
        className="text-xl font-semibold mb-2"
        style={{ color: 'var(--foreground)' }}
      >
        What's on your mind?
      </h2>

      <p
        className="text-sm leading-relaxed max-w-sm mb-8"
        style={{ color: 'var(--muted-foreground)' }}
      >
        You can talk about your day, something you're feeling, or anything you
        just need to put into words. There's no need to have the right words.
      </p>

      {/* Suggestion chips */}
      <div className="flex flex-wrap justify-center gap-2 max-w-md">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onSuggest(s)}
            className="text-xs px-3.5 py-1.5 rounded-full border cursor-pointer transition-colors duration-150 font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--primary-dark)]"
            style={{
              borderColor: 'color-mix(in srgb, var(--primary) 35%, transparent)',
              color: 'var(--primary-dark)',
              background: 'color-mix(in srgb, var(--secondary) 20%, transparent)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'color-mix(in srgb, var(--secondary) 40%, transparent)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'color-mix(in srgb, var(--secondary) 20%, transparent)';
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
