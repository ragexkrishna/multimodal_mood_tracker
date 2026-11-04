/**
 * JournalEmptyState.jsx
 * Shown when the user has no journal entries.
 * Calm, inviting. No fake entries.
 */
import React from 'react';
import { Feather } from 'lucide-react';
import Button from '../ui/Button';

export default function JournalEmptyState({ onNewEntry }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      {/* Calm wave illustration using CSS */}
      <div className="relative mb-8">
        {/* Outer ring */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle at 40% 40%, color-mix(in srgb, var(--secondary) 35%, transparent), color-mix(in srgb, var(--primary) 10%, transparent))',
            border: '1.5px solid color-mix(in srgb, var(--primary) 25%, transparent)',
          }}
        >
          {/* Inner soft glow */}
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--secondary) 30%, var(--surface))',
            }}
          >
            <Feather
              className="w-7 h-7"
              style={{ color: 'var(--primary-dark)' }}
            />
          </div>
        </div>
      </div>

      <h2
        className="text-xl font-semibold mb-2"
        style={{ color: 'var(--foreground)' }}
      >
        Your journal is still quiet.
      </h2>

      <p
        className="text-sm leading-relaxed max-w-xs mb-8"
        style={{ color: 'var(--muted-foreground)' }}
      >
        Whenever you're ready, write something down. Your words stay here,
        just for you.
      </p>

      <Button variant="primary" onClick={onNewEntry}>
        Write Your First Entry
      </Button>
    </div>
  );
}
