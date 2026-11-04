import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import TideVisual from '../ui/TideVisual';
import { ArrowRight, Clock } from 'lucide-react';

/**
 * CheckInHero
 *
 * The primary CTA card on the home page.
 * Capped at roughly 30% viewport height on desktop.
 * Displays a calm tide visual on the right — not a literal ocean illustration.
 */
export default function CheckInHero() {
  const navigate = useNavigate();

  return (
    <Card
      className="relative overflow-hidden"
      style={{ maxHeight: '30vh', minHeight: 160 }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 h-full">
        {/* Left — copy + CTA */}
        <div className="flex flex-col justify-center gap-3 flex-1 min-w-0 py-1">
          <Badge variant="teal" dot>Daily Check-In</Badge>

          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--foreground)] tracking-tight leading-tight">
              How are you feeling today?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1 leading-relaxed">
              Your mind has tides. Take a moment to check in.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="primary"
              icon={ArrowRight}
              onClick={() => navigate('/check-in')}
              aria-label="Start your daily check-in"
            >
              Start Check-In
            </Button>
            <span className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
              About 60 seconds
            </span>
          </div>
        </div>

        {/* Right — decorative tide visual */}
        <div
          className="shrink-0 hidden md:flex items-end justify-center self-stretch overflow-hidden rounded-xl"
          style={{ width: 180, background: 'color-mix(in srgb, var(--secondary) 12%, transparent)' }}
          aria-hidden="true"
        >
          <TideVisual />
        </div>
      </div>
    </Card>
  );
}
