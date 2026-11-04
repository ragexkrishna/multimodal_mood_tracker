import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { WaveGraphic } from '../ui/TideVisual';
import { Info, ArrowRight, Waves } from 'lucide-react';

// ─── States ────────────────────────────────────────────────────────────────

function EmptyState({ onStartCheckin }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
        >
          <Waves className="w-5 h-5 text-[var(--primary-dark)]" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--foreground)]">
            Your tide is waiting to be discovered.
          </p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Complete a check-in to see how you&apos;re feeling today.
          </p>
        </div>
      </div>

      <div className="my-1 w-full pointer-events-none opacity-40">
        <WaveGraphic color="var(--primary)" height={20} />
      </div>

      <Button
        variant="secondary"
        size="sm"
        icon={ArrowRight}
        onClick={onStartCheckin}
        aria-label="Start your daily check-in"
      >
        Start Check-In
      </Button>
    </div>
  );
}

function PopulatedState({ tide }) {
  const hasConfidence = tide.confidence != null && tide.confidence > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold text-[var(--foreground)]">{tide.state}</h3>
      </div>

      <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
        {tide.summary}
      </p>

      {/* Confidence bar — only when real confidence is available */}
      {hasConfidence && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[var(--muted-foreground)] font-medium">Signal confidence</span>
            <span className="text-[var(--primary-dark)] font-semibold">{tide.confidence}%</span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${tide.confidence}%`,
                background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
              }}
            />
          </div>
        </div>
      )}

      <div className="pointer-events-none opacity-50 -mx-1">
        <WaveGraphic color="var(--primary)" height={22} />
      </div>

      {tide.completedAt && (
        <p className="text-[11px] text-[var(--muted-foreground)]">
          Completed today at {tide.completedAt}
        </p>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

/**
 * TodaysTide
 *
 * Displays today's emotional tide summary.
 * Shows an empty state if the user hasn't completed a check-in yet.
 * Must be driven by real API data from useHomeDashboard.
 *
 * Props:
 *   tide          — { state, summary, confidence, completedAt, disclaimer }
 *   hasCheckedIn  — boolean
 *   isLoading     — boolean
 *   error         — string | null
 */
export default function TodaysTide({
  tide = { disclaimer: 'AI estimate · Not a medical diagnosis' },
  hasCheckedIn = false,
  isLoading = false,
  error = null,
}) {
  const navigate = useNavigate();

  return (
    <Card className="flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-dark)]">
          Today&apos;s Tide
        </span>
        {hasCheckedIn && tide.confidence != null && tide.confidence > 0 && (
          <Badge variant="seafoam">
            {tide.confidence}% confidence
          </Badge>
        )}
      </div>

      {/* Body */}
      <div className="flex-1">
        {isLoading && (
          <div className="space-y-2 animate-pulse">
            <div className="h-4 bg-[var(--border)] rounded w-3/4" />
            <div className="h-3 bg-[var(--border)] rounded w-full" />
            <div className="h-3 bg-[var(--border)] rounded w-5/6" />
          </div>
        )}

        {!isLoading && error && (
          <div className="space-y-2">
            <p className="text-sm text-[var(--foreground)]">Something didn&apos;t load correctly.</p>
            <p className="text-xs text-[var(--muted-foreground)]">Let&apos;s try that again.</p>
            <Button variant="ghost" size="sm" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !error && !hasCheckedIn && (
          <EmptyState onStartCheckin={() => navigate('/check-in')} />
        )}

        {!isLoading && !error && hasCheckedIn && (
          <PopulatedState tide={tide} />
        )}
      </div>

      {/* Footer disclaimer — always visible */}
      <div className="pt-4 border-t border-[var(--border)] mt-4">
        <div className="flex items-start gap-1.5 text-[11px] text-[var(--muted-foreground)] leading-snug">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--primary)]" aria-hidden="true" />
          <span>{tide?.disclaimer ?? 'AI estimate · Not a medical diagnosis'}</span>
        </div>
      </div>
    </Card>
  );
}
