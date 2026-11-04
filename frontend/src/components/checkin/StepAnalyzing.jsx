import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import TideVisual from '../ui/TideVisual';
import { CheckCircle2, Loader2 } from 'lucide-react';

const ANALYSIS_STAGES = [
  'Reading your reflection',
  'Listening to your voice',
  'Looking at optional facial signals',
  'Bringing everything together',
];

export default function StepAnalyzing({ onComplete }) {
  const [currentStageIdx, setCurrentStageIdx] = useState(0);

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setCurrentStageIdx((prev) => {
        if (prev < ANALYSIS_STAGES.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stageTimer);
          setTimeout(() => {
            onComplete();
          }, 800);
          return prev;
        }
      });
    }, 750);

    return () => clearInterval(stageTimer);
  }, [onComplete]);

  return (
    <Card className="max-w-xl mx-auto py-10 px-6 sm:px-10 text-center space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[var(--foreground)] tracking-tight">
          Taking a moment to understand your check-in…
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1.5 max-w-md mx-auto">
          Synthesizing your input into a calm emotional snapshot.
        </p>
      </div>

      {/* Wave Flowing Animation Container */}
      <div className="relative w-full h-36 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] overflow-hidden flex items-center justify-center p-4">
        {/* Animated Background Wave */}
        <div className="absolute inset-0 opacity-40 animate-pulse">
          <TideVisual />
        </div>

        {/* Center Spinner */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-2">
          <div className="w-12 h-12 rounded-full bg-[var(--surface)] border border-[var(--primary)]/40 flex items-center justify-center shadow-md">
            <Loader2 className="w-6 h-6 text-[var(--primary-dark)] animate-spin" />
          </div>
        </div>
      </div>

      {/* Progress Stages List */}
      <div className="max-w-sm mx-auto space-y-2.5 text-left pt-2">
        {ANALYSIS_STAGES.map((stage, idx) => {
          const isDone = idx < currentStageIdx;
          const isCurrent = idx === currentStageIdx;

          return (
            <div
              key={stage}
              className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-300 ${
                isCurrent
                  ? 'bg-[var(--secondary)]/40 border-[var(--primary)] shadow-2xs'
                  : isDone
                  ? 'bg-[var(--surface-elevated)] border-transparent opacity-80'
                  : 'bg-transparent border-transparent opacity-40'
              }`}
            >
              <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--primary-dark)]" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-[var(--primary-dark)] animate-spin" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
                )}
              </div>
              <span
                className={`text-xs font-medium ${
                  isCurrent
                    ? 'text-[var(--primary-dark)] font-semibold'
                    : isDone
                    ? 'text-[var(--foreground)]'
                    : 'text-[var(--muted-foreground)]'
                }`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
