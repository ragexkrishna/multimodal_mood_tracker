import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import {
  Waves,
  Heart,
  BookOpen,
  MessageSquare,
  Compass,
  CheckCircle2,
  ArrowRight,
  Mic,
  Camera,
  Brain,
  User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Map mood/emotion to tide personality
const TIDE_MAP = {
  great:     { title: 'High Tide',     desc: 'Bright, vibrant energy carrying positive momentum.',         badge: 'Energized', color: 'var(--primary-dark)' },
  good:      { title: 'Gentle Tide',   desc: 'Smooth, serene rhythm with calm clarity.',                  badge: 'Calm',      color: 'var(--primary-dark)' },
  okay:      { title: 'Mid Tide',      desc: 'Steady and balanced with a quiet pace.',                    badge: 'Balanced',  color: 'var(--muted-foreground)' },
  neutral:   { title: 'Still Tide',    desc: 'Calm and balanced — a steady, centered state.',             badge: 'Neutral',   color: 'var(--muted-foreground)' },
  low:       { title: 'Ebb Tide',      desc: 'Feeling a little low today. A gentle moment to rest.',     badge: 'Resting',   color: 'var(--coral)' },
  difficult: { title: 'Heavy Tide',    desc: 'Something feels heavy today. Take it one moment at a time.', badge: 'Reflective', color: 'var(--coral)' },
  sad:       { title: 'Ebb Tide',      desc: 'Feeling low. Be gentle with yourself right now.',           badge: 'Resting',   color: 'var(--coral)' },
  happy:     { title: 'High Tide',     desc: 'A wave of joy and brightness — wonderful to feel this way.', badge: 'Energized', color: 'var(--primary-dark)' },
};

function getTide(selectedMood, aiMood) {
  // Prefer the AI-detected mood, fall back to self-selected
  const key = aiMood || selectedMood?.id || 'okay';
  return TIDE_MAP[key] || TIDE_MAP['okay'];
}

function SignalChip({ icon: Icon, label, value, color }) {
  return (
    <div className="p-2.5 rounded-lg bg-[var(--surface-elevated)] text-center flex flex-col gap-0.5">
      <div className="flex items-center justify-center gap-1 mb-0.5">
        <Icon className="w-3 h-3" style={{ color }} />
        <span className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)]">{label}</span>
      </div>
      <span className="text-xs font-bold text-[var(--foreground)] block leading-tight">{value}</span>
    </div>
  );
}

export default function StepResult({
  selectedMood,
  selectedFeelings = [],
  reflectionText,
  voiceState,
  voiceResult,
  facialInput,
  checkInResult,
}) {
  const navigate = useNavigate();

  // Derive AI result values
  const aiMood       = checkInResult?.result?.mood ?? null;
  const aiConfidence = checkInResult?.result?.confidence ?? null;
  const aiSource     = checkInResult?.result?.source ?? 'self-reported';
  const hasRealAI    = !!checkInResult && checkInResult.status === 'success';

  const tide = getTide(selectedMood, aiMood);

  // Confidence display
  const confidenceLabel =
    aiConfidence != null
      ? `${Math.round(aiConfidence * 100)}%`
      : aiConfidence === 0
      ? '0%'
      : 'N/A';

  // Source icon
  const sourceIcon = aiSource === 'text' ? Brain
    : aiSource === 'voice' ? Mic
    : aiSource === 'facial' ? Camera
    : User;

  // Voice signal value
  const voiceLabel = voiceResult
    ? voiceResult.emotion
    : voiceState === 'skipped' || voiceState === 'idle'
    ? 'Skipped'
    : 'Recorded';

  // Facial signal value
  const facialLabel = facialInput?.status === 'analyzed'
    ? `${facialInput.emotion}`
    : facialInput?.status === 'no_face'
    ? 'No face'
    : 'Skipped';

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)] tracking-tight">
            Your Check-In
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-0.5">
            Here is your daily emotional tide summary.
          </p>
        </div>
        <Badge variant="seafoam" icon={CheckCircle2}>Complete</Badge>
      </div>

      {/* Main Result Card — Today's Tide */}
      <Card className="space-y-5 relative overflow-hidden">
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--lavender)]" />

        <div className="pt-2 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--secondary)]/50 border border-[var(--primary)]/40 flex items-center justify-center text-[var(--primary-dark)]">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block">
                Today's Tide
              </span>
              <h2 className="text-xl font-bold text-[var(--foreground)]">
                {tide.title}
              </h2>
            </div>
          </div>
          <Badge variant="teal">
            {tide.badge}
          </Badge>
        </div>

        <p className="text-sm text-[var(--foreground)] leading-relaxed bg-[var(--surface-elevated)] p-4 rounded-xl border border-[var(--border)]">
          {tide.desc}
        </p>

        {/* AI Result Summary */}
        {hasRealAI ? (
          <div className="p-4 rounded-xl bg-[var(--secondary)]/20 border border-[var(--primary)]/30 space-y-2">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-[var(--primary-dark)]" />
              <span className="text-xs font-semibold text-[var(--primary-dark)]">AI Analysis Result</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--muted-foreground)]">Detected mood</span>
              <span className="font-semibold text-[var(--foreground)] capitalize">{aiMood || selectedMood?.label || 'Unknown'}</span>
            </div>
            {aiConfidence != null && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--muted-foreground)]">Confidence</span>
                <span className="font-mono text-[var(--foreground)]">{confidenceLabel}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--muted-foreground)]">Signal source</span>
              <span className="flex items-center gap-1 text-[var(--foreground)] capitalize">
                {React.createElement(sourceIcon, { className: 'w-3.5 h-3.5 text-[var(--primary-dark)]' })}
                {aiSource}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] flex items-start gap-3">
            <User className="w-4 h-4 text-[var(--muted-foreground)] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              <strong className="font-semibold text-[var(--foreground)] block mb-0.5">
                Self-Reported Mood
              </strong>
              Based on what you told us — {selectedMood?.label ?? 'unknown'}.
            </div>
          </div>
        )}

        {/* Breakdown of captured signals */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--border)]">
          <SignalChip
            icon={User}
            label="Mood"
            value={selectedMood ? `${selectedMood.emoji} ${selectedMood.label}` : 'Okay'}
            color="var(--primary-dark)"
          />
          <SignalChip
            icon={Heart}
            label="Feelings"
            value={selectedFeelings.length ? `${selectedFeelings.length} noted` : 'None'}
            color="var(--coral)"
          />
          <SignalChip
            icon={Mic}
            label="Voice"
            value={voiceLabel}
            color={voiceResult ? 'var(--primary-dark)' : 'var(--muted-foreground)'}
          />
          <SignalChip
            icon={Camera}
            label="Facial"
            value={facialLabel}
            color={facialInput?.status === 'analyzed' ? 'var(--primary-dark)' : 'var(--muted-foreground)'}
          />
        </div>

        <div className="text-center pt-1 text-[11px] text-[var(--muted-foreground)]">
          AI estimate · Not a medical diagnosis · Always consult a professional for clinical advice
        </div>
      </Card>

      {/* NEXT STEPS CARD */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-[var(--primary-dark)]" />
          <h3 className="text-base font-semibold text-[var(--foreground)]">
            Something gentle for you
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
          Take a few quiet minutes to slow down and breathe. You can explore your thoughts further in your journal or chat with MindFulMate.
        </p>

        {/* Route Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            icon={BookOpen}
            className="justify-center py-2.5"
            onClick={() => navigate('/journal')}
          >
            Write in Journal
          </Button>

          <Button
            variant="secondary"
            size="sm"
            icon={MessageSquare}
            className="justify-center py-2.5"
            onClick={() => navigate('/ai')}
          >
            Talk to MindFulMate
          </Button>

          <Button
            variant="secondary"
            size="sm"
            icon={Compass}
            className="justify-center py-2.5"
            onClick={() => navigate('/wellness')}
          >
            Find Your Calm
          </Button>
        </div>

        <div className="pt-4 border-t border-[var(--border)] flex justify-end">
          <Button
            variant="primary"
            icon={ArrowRight}
            onClick={() => navigate('/home')}
          >
            Done
          </Button>
        </div>
      </Card>
    </div>
  );
}
