/**
 * MoodEmptyState.jsx
 * Shown when the user has no check-in history at all.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Waves, ArrowRight } from 'lucide-react';
import Button from '../ui/Button';

export default function MoodEmptyState() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      {/* Animated wave illustration */}
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--secondary) 40%, transparent), color-mix(in srgb, var(--primary) 15%, transparent))',
          border: '2px solid color-mix(in srgb, var(--primary) 30%, transparent)',
        }}
      >
        <Waves
          className="w-9 h-9 animate-pulse"
          style={{ color: 'var(--primary-dark)' }}
        />
      </div>

      <h2
        className="text-xl font-semibold mb-3"
        style={{ color: 'var(--foreground)' }}
      >
        Your tide hasn't been mapped yet.
      </h2>

      <p
        className="text-sm max-w-sm leading-relaxed mb-8"
        style={{ color: 'var(--muted-foreground)' }}
      >
        Complete a few check-ins and MindFul will help you notice your rhythm
        over time. Every moment you check in adds depth to your picture.
      </p>

      <Button
        variant="primary"
        icon={ArrowRight}
        onClick={() => navigate('/check-in')}
      >
        Start Your First Check-In
      </Button>

      <p
        className="text-[11px] mt-4"
        style={{ color: 'var(--muted-foreground)' }}
      >
        AI estimate · Not a medical diagnosis
      </p>
    </div>
  );
}
