/**
 * BreathingExercise.jsx
 * Real interactive breathing exercise using the 4-2-6 pattern.
 * Fully accessible: reduced-motion shows a static countdown.
 * Phases: Inhale 4s → Hold 2s → Exhale 6s → repeat × 4 cycles ≈ 1 min.
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Play, Pause } from 'lucide-react';
import { BREATHING_PHASES, BREATHING_TOTAL_CYCLES } from './wellnessData';
import Button from '../ui/Button';

// ── Detect reduced-motion preference ─────────────────────────────────────────
const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Phase ring progress ────────────────────────────────────────────────────────
function PhaseRing({ phaseIdx, count, done }) {
  const phase = BREATHING_PHASES[phaseIdx];
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const elapsed = phase.duration - count;
  const progress = elapsed / phase.duration;
  const dashOffset = circumference * (1 - progress);

  return (
    <svg
      width="220"
      height="220"
      viewBox="0 0 220 220"
      aria-hidden="true"
      className={prefersReducedMotion ? '' : 'transition-all duration-200'}
    >
      {/* Track */}
      <circle
        cx="110"
        cy="110"
        r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth="8"
      />
      {/* Progress arc */}
      <circle
        cx="110"
        cy="110"
        r={radius}
        fill="none"
        stroke={done ? 'var(--secondary)' : phase.colorVar}
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        transform="rotate(-90 110 110)"
        className={prefersReducedMotion ? '' : 'transition-all duration-1000 ease-linear'}
      />
      {/* Subtle inner fill */}
      <circle
        cx="110"
        cy="110"
        r={radius - 10}
        fill={done ? 'color-mix(in srgb, var(--secondary) 10%, transparent)' : 'color-mix(in srgb, ' + phase.colorVar + ' 8%, transparent)'}
      />
    </svg>
  );
}

// ── Component ──────────────────────────────────────────────────────────────────
export default function BreathingExercise({ onClose }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount] = useState(BREATHING_PHASES[0].duration);
  const [cycle, setCycle] = useState(1);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef(null);

  const phase = BREATHING_PHASES[phaseIdx];

  const stopInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    setCount((c) => {
      if (c <= 1) {
        // Move to next phase
        setPhaseIdx((p) => {
          const next = (p + 1) % BREATHING_PHASES.length;
          // Completed a full cycle when wrapping back to 0
          if (next === 0) {
            setCycle((cy) => {
              const nextCycle = cy + 1;
              if (nextCycle > BREATHING_TOTAL_CYCLES) {
                // Done
                stopInterval();
                setRunning(false);
                setDone(true);
                return cy;
              }
              return nextCycle;
            });
          }
          setCount(BREATHING_PHASES[next].duration);
          return next;
        });
        return BREATHING_PHASES[(phaseIdx + 1) % BREATHING_PHASES.length].duration;
      }
      return c - 1;
    });
  }, [phaseIdx, stopInterval]);

  const start = useCallback(() => {
    if (running || done) return;
    setRunning(true);
    intervalRef.current = setInterval(tick, 1000);
  }, [running, done, tick]);

  const pause = useCallback(() => {
    setRunning(false);
    stopInterval();
  }, [stopInterval]);

  const restart = useCallback(() => {
    stopInterval();
    setRunning(false);
    setDone(false);
    setPhaseIdx(0);
    setCount(BREATHING_PHASES[0].duration);
    setCycle(1);
  }, [stopInterval]);

  // Cleanup on unmount
  useEffect(() => () => stopInterval(), [stopInterval]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Breathing exercise"
    >
      <div
        className="w-full max-w-sm rounded-3xl border p-8 shadow-2xl relative flex flex-col items-center gap-6"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close breathing exercise"
          className="absolute top-4 right-4 p-1.5 rounded-lg cursor-pointer transition-colors"
          style={{ color: 'var(--muted-foreground)' }}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="text-center">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-1"
            style={{ color: 'var(--muted-foreground)' }}
          >
            Breathing Break
          </p>
          <h2 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
            {done ? 'You made a little space for yourself.' : 'Inhale · Hold · Exhale'}
          </h2>
        </div>

        {/* Visualiser */}
        <div className="relative flex items-center justify-center" style={{ width: 220, height: 220 }}>
          <PhaseRing phaseIdx={phaseIdx} count={count} done={done} />

          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
            {done ? (
              <p className="text-sm font-medium text-center px-4" style={{ color: 'var(--foreground)' }}>
                Well done.
              </p>
            ) : (
              <>
                <span
                  className="text-5xl font-light tabular-nums leading-none"
                  style={{ color: 'var(--foreground)' }}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {count}
                </span>
                <span
                  className="text-sm font-semibold mt-1"
                  style={{ color: phase.colorVar }}
                >
                  {phase.label}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Cycle progress */}
        {!done && (
          <p className="text-xs text-center" style={{ color: 'var(--muted-foreground)' }}>
            Cycle {Math.min(cycle, BREATHING_TOTAL_CYCLES)} of {BREATHING_TOTAL_CYCLES}
          </p>
        )}

        {/* Controls */}
        <div className="flex items-center gap-3">
          {done ? (
            <Button variant="primary" onClick={onClose}>
              Done
            </Button>
          ) : running ? (
            <>
              <Button variant="secondary" icon={Pause} onClick={pause}>
                Pause
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                End
              </Button>
            </>
          ) : (
            <>
              <Button variant="primary" icon={Play} onClick={start}>
                {cycle === 1 && count === BREATHING_PHASES[0].duration ? 'Start Breathing' : 'Resume'}
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                End
              </Button>
            </>
          )}
        </div>

        {/* Non-medical disclaimer */}
        <p className="text-[11px] text-center" style={{ color: 'var(--muted-foreground)' }}>
          For general relaxation only · Not medical advice.
        </p>
      </div>
    </div>
  );
}
