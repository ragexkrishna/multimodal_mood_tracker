import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import RhythmDots from './RhythmDots';
import { Waves, Sparkles } from 'lucide-react';

export default function RhythmCard({ showDetails = false }) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Waves className="w-4 h-4 text-[var(--primary)]" />
          <h3 className="text-base font-semibold text-[var(--foreground)]">Your Rhythm</h3>
        </div>
        <Badge variant="teal" icon={Sparkles}>
          7 Days Consistent
        </Badge>
      </div>

      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
        Tracking your gentle daily flow across check-ins, journaling, and wellness practices.
      </p>

      {/* Main Check-In Rhythm */}
      <div>
        <div className="text-xs font-semibold text-[var(--foreground)] mb-2">Daily Check-Ins</div>
        <RhythmDots />
      </div>

      {showDetails && (
        <div className="pt-4 border-t border-[var(--border)] space-y-4">
          <div>
            <div className="text-xs font-semibold text-[var(--foreground)] mb-2">Journal Reflections</div>
            <RhythmDots
              days={[
                { label: 'M', completed: true },
                { label: 'T', completed: true },
                { label: 'W', completed: true },
                { label: 'T', completed: false },
                { label: 'F', completed: true },
                { label: 'S', completed: true },
                { label: 'S', completed: true, isToday: true },
              ]}
            />
          </div>

          <div>
            <div className="text-xs font-semibold text-[var(--foreground)] mb-2">Wellness Practices</div>
            <RhythmDots
              days={[
                { label: 'M', completed: true },
                { label: 'T', completed: false },
                { label: 'W', completed: true },
                { label: 'T', completed: true },
                { label: 'F', completed: true },
                { label: 'S', completed: true },
                { label: 'S', completed: true, isToday: true },
              ]}
            />
          </div>
        </div>
      )}
    </Card>
  );
}
