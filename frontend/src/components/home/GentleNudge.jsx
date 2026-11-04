import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { ArrowRight, Leaf } from 'lucide-react';

const DEFAULT_NUDGE = {
  heading: 'Take a small pause today.',
  body: 'Even a minute of reflection can help you reconnect with how you\'re feeling right now.',
  actionLabel: 'Take a moment',
  actionPath: '/check-in',
};

/**
 * GentleNudge
 *
 * A soft, warm card that invites the user to take a small action.
 * NOT a notification system — copy is warm and supportive, not urgent.
 *
 * Props (all optional):
 *   nudge      — { heading, body, actionLabel, actionPath }
 *   isLoading  — boolean
 */
export default function GentleNudge({
  nudge = DEFAULT_NUDGE,
  isLoading = false,
}) {
  const navigate = useNavigate();

  return (
    <Card
      className="border-l-4"
      style={{ borderLeftColor: 'var(--secondary)' }}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="p-2 rounded-xl shrink-0 mt-0.5"
          style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
        >
          <Leaf className="w-4 h-4 text-[var(--primary-dark)]" aria-hidden="true" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-3.5 bg-[var(--border)] rounded w-2/3" />
              <div className="h-3 bg-[var(--border)] rounded w-full" />
              <div className="h-3 bg-[var(--border)] rounded w-5/6" />
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
                Gentle Nudge
              </p>
              <p className="text-sm font-medium text-[var(--foreground)] mb-1">
                {nudge.heading}
              </p>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed mb-3">
                {nudge.body}
              </p>
              <Button
                variant="secondary"
                size="sm"
                icon={ArrowRight}
                onClick={() => navigate(nudge.actionPath)}
                aria-label={nudge.actionLabel}
              >
                {nudge.actionLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
