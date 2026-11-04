import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { Sparkles, Edit3, ShieldAlert } from 'lucide-react';

export default function StepReview({
  selectedMood,
  selectedFeelings = [],
  reflectionText,
  voiceState,
  voiceResult,
  facialInput,
  onAnalyze,
  onGoToStep,
}) {
  const isReflectionAdded = Boolean(reflectionText && reflectionText.trim());
  const isVoiceAdded = voiceState === 'analyzed' || voiceResult?.emotion;
  const isFacialAdded = facialInput?.status === 'analyzed';

  return (
    <Card className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
            Your Check-In
          </h2>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Review your signals before we synthesize your baseline.
          </p>
        </div>
        <Badge variant="teal">Ready to Analyze</Badge>
      </div>

      {/* Summary Items Table/Grid */}
      <div className="space-y-3">
        {/* Mood */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block mb-0.5">
              Mood
            </span>
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <span>{selectedMood?.emoji || '😐'}</span>
              <span>{selectedMood?.label || 'Not specified'}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(1)}
            className="text-xs text-[var(--primary-dark)] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3 h-3" /> Change
          </button>
        </div>

        {/* Feelings */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block mb-0.5">
              Feeling
            </span>
            <div className="text-sm font-medium text-[var(--foreground)]">
              {selectedFeelings.length > 0 ? (
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedFeelings.map((f) => (
                    <Badge key={f} variant="seafoam">
                      {f}
                    </Badge>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-[var(--muted-foreground)] italic">None selected</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(1)}
            className="text-xs text-[var(--primary-dark)] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3 h-3" /> Change
          </button>
        </div>

        {/* Reflection */}
        <div className="flex items-start justify-between p-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
          <div className="flex-1 pr-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block mb-0.5">
              Reflection
            </span>
            {isReflectionAdded ? (
              <p className="text-xs text-[var(--foreground)] leading-relaxed italic line-clamp-2">
                &ldquo;{reflectionText.trim()}&rdquo;
              </p>
            ) : (
              <span className="text-xs text-[var(--muted-foreground)] italic">Skipped</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onGoToStep(2)}
            className="text-xs text-[var(--primary-dark)] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3 h-3" /> Change
          </button>
        </div>

        {/* Voice & Facial in 2 Columns */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block mb-0.5">
                Voice
              </span>
              <span className={`text-xs font-medium ${isVoiceAdded ? 'text-[var(--primary-dark)] font-semibold' : 'text-[var(--muted-foreground)]'}`}>
                {isVoiceAdded && voiceResult?.emotion
                  ? `${voiceResult.emotion} → ${voiceResult.mood}`
                  : isVoiceAdded
                  ? 'Added'
                  : 'Skipped'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onGoToStep(3)}
              className="text-xs text-[var(--primary-dark)] hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block mb-0.5">
                Facial expression
              </span>
              <span className={`text-xs font-medium ${isFacialAdded ? 'text-[var(--primary-dark)] font-semibold' : 'text-[var(--muted-foreground)]'}`}>
                {isFacialAdded
                  ? `${facialInput.emotion} → ${facialInput.mood}`
                  : facialInput?.status === 'no_face'
                  ? 'No face detected'
                  : 'Skipped'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onGoToStep(4)}
              className="text-xs text-[var(--primary-dark)] hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>
        </div>
      </div>

      {/* Action CTA & Disclaimer */}
      <div className="pt-4 border-t border-[var(--border)] space-y-3 text-center">
        <Button
          variant="primary"
          size="lg"
          icon={Sparkles}
          className="w-full justify-center"
          onClick={onAnalyze}
        >
          Analyze My Check-In
        </Button>
        <p className="text-[11px] text-[var(--muted-foreground)] flex items-center justify-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          MindFul provides an AI-based wellness estimate, not a medical diagnosis.
        </p>
      </div>
    </Card>
  );
}
