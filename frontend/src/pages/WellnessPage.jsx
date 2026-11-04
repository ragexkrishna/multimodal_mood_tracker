/**
 * WellnessPage.jsx  —  /wellness
 *
 * "Find Your Calm"
 * "Small moments can make space for a calmer day."
 *
 * Activities are static frontend content.
 * Featured card is personalized from the user's REAL latest check-in mood.
 * No medical claims. No gamification. No streak counters.
 */
import React, { useState, useEffect } from 'react';
import { Wind, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

import { CATEGORIES, ACTIVITIES } from '../components/wellness/wellnessData';
import BreathingExercise from '../components/wellness/BreathingExercise';
import ActivityDetail from '../components/wellness/ActivityDetail';
import { getMoodHistory } from '../services/api';

// ── Mood-based personalization ───────────────────────────────────────────────────────────────────
// Maps the latest real check-in mood to a gentle suggestion on the featured card.
// Non-clinical, non-diagnostic language. Gracefully degrades to neutral default.
const MOOD_SUGGESTIONS = {
  great: {
    badge: 'Keep the good energy going.',
    heading: 'Take a Breathing Break',
    body: 'You seem to be in a good place. Taking a mindful breath can help you stay grounded.',
  },
  good: {
    badge: 'Keep the good energy going.',
    heading: 'Take a Breathing Break',
    body: 'A quiet moment to breathe can help you carry that feeling through the day.',
  },
  okay: {
    badge: 'Need a reset?',
    heading: 'Take a Breathing Break',
    body: 'Give yourself a quiet minute. Slow your breathing and let your attention settle.',
  },
  low: {
    badge: 'Something gentle for you.',
    heading: 'Take a Breathing Break',
    body: 'When things feel heavy, a slow breath can be a small, kind thing to do for yourself.',
  },
  difficult: {
    badge: 'Something gentle for you.',
    heading: 'Take a Breathing Break',
    body: 'It\'s okay to take it slow. A quiet breath is always here when you need it.',
  },
};

const NEUTRAL_SUGGESTION = {
  badge: null,
  heading: 'Take a Breathing Break',
  body: 'Give yourself a quiet minute. Slow your breathing and let your attention settle. No preparation needed — just begin.',
};

function useMoodPersonalization() {
  const [suggestion, setSuggestion] = useState(NEUTRAL_SUGGESTION);
  const [latestMood, setLatestMood] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getMoodHistory('7d')
      .then((data) => {
        if (cancelled) return;
        const history = data?.history ?? [];
        if (history.length === 0) return;
        // Most recent entry first
        const latest = history[0];
        const mood = latest?.mood?.toLowerCase?.();
        setLatestMood(mood ?? null);
        setSuggestion(MOOD_SUGGESTIONS[mood] ?? NEUTRAL_SUGGESTION);
      })
      .catch(() => {
        // API unavailable — keep neutral default silently
      });
    return () => { cancelled = true; };
  }, []);

  return { suggestion, latestMood };
}

// ── Category filter tabs ───────────────────────────────────────────────────────
function WellnessCategories({ active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter activities by category">
      {CATEGORIES.map((cat) => {
        const isActive = active === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onChange(cat.id)}
            aria-pressed={isActive}
            className="px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2"
            style={
              isActive
                ? {
                    background: 'var(--primary-dark)',
                    color: '#fff',
                    borderColor: 'var(--primary-dark)',
                  }
                : {
                    background: 'var(--surface)',
                    color: 'var(--muted-foreground)',
                    borderColor: 'var(--border)',
                  }
            }
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}

// ── Activity card ─────────────────────────────────────────────────────────────
const BADGE_STYLES = {
  teal:     { bg: 'color-mix(in srgb, var(--primary) 12%, transparent)',    text: 'var(--primary-dark)',  border: 'color-mix(in srgb, var(--primary) 25%, transparent)' },
  lavender: { bg: 'color-mix(in srgb, var(--lavender) 20%, transparent)',   text: 'var(--foreground)',    border: 'color-mix(in srgb, var(--lavender) 35%, transparent)' },
  seafoam:  { bg: 'color-mix(in srgb, var(--secondary) 30%, transparent)',  text: 'var(--primary-dark)',  border: 'color-mix(in srgb, var(--secondary) 50%, transparent)' },
  coral:    { bg: 'color-mix(in srgb, var(--coral) 15%, transparent)',       text: 'var(--foreground)',    border: 'color-mix(in srgb, var(--coral) 30%, transparent)' },
};

function WellnessActivityCard({ activity, onOpen }) {
  const Icon = activity.icon;
  const colors = BADGE_STYLES[activity.badge] ?? BADGE_STYLES.teal;

  return (
    <button
      type="button"
      onClick={() => onOpen(activity)}
      aria-label={`Open activity: ${activity.title}`}
      className="w-full text-left rounded-2xl border p-5 transition-all duration-150 cursor-pointer group focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--primary-dark)]"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--primary) 40%, transparent)';
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(23,50,77,0.10)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
    >
      {/* Icon + duration */}
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: colors.bg }}
        >
          {Icon && <Icon className="w-5 h-5" style={{ color: colors.text }} />}
        </div>
        <div
          className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-full"
          style={{
            background: colors.bg,
            color: colors.text,
            border: `1px solid ${colors.border}`,
          }}
        >
          <Clock className="w-3 h-3" />
          {activity.duration}
        </div>
      </div>

      {/* Title + description */}
      <h3
        className="text-sm font-semibold mb-1.5"
        style={{ color: 'var(--foreground)' }}
      >
        {activity.title}
      </h3>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
        {activity.description}
      </p>

      {/* Route pill */}
      {activity.route && (
        <div
          className="mt-3 text-[11px] font-medium"
          style={{ color: colors.text }}
        >
          {activity.routeLabel} →
        </div>
      )}
    </button>
  );
}

// ── Featured breathing card (mood-personalized) ──────────────────────────────────────
// suggestion.badge — non-null when derived from a real mood; null = generic
function FeaturedWellnessCard({ onStart, suggestion }) {
  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-0 md:gap-6">
        {/* Content */}
        <div className="flex-1 p-6 md:p-8">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="teal">{suggestion.badge ?? 'Featured'}</Badge>
            <span
              className="flex items-center gap-1 text-xs"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <Clock className="w-3 h-3" />
              ~1 min
            </span>
          </div>

          <h2
            className="text-xl font-semibold mb-2"
            style={{ color: 'var(--foreground)' }}
          >
            {suggestion.heading}
          </h2>
          <p
            className="text-sm leading-relaxed mb-5 max-w-md"
            style={{ color: 'var(--muted-foreground)' }}
          >
            {suggestion.body}
          </p>

          {/* Pattern chips */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['Inhale — 4s', 'Hold — 2s', 'Exhale — 6s'].map((s) => (
              <span
                key={s}
                className="text-xs px-3 py-1.5 rounded-full border font-medium"
                style={{
                  background: 'color-mix(in srgb, var(--secondary) 20%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--secondary) 50%, transparent)',
                  color: 'var(--primary-dark)',
                }}
              >
                {s}
              </span>
            ))}
          </div>

          <Button variant="primary" onClick={onStart}>
            Start Breathing
          </Button>
        </div>

        {/* Calm wave visual */}
        <div
          className="hidden md:flex w-52 h-full min-h-[220px] items-center justify-center shrink-0 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, color-mix(in srgb, var(--secondary) 30%, var(--surface)), color-mix(in srgb, var(--primary) 8%, var(--surface)))',
            borderLeft: '1px solid var(--border)',
          }}
          aria-hidden="true"
        >
          {/* Layered wave circles */}
          {[52, 38, 24].map((size, i) => (
            <div
              key={i}
              className="absolute rounded-full border"
              style={{
                width: size * 2,
                height: size * 2,
                borderColor: `color-mix(in srgb, var(--primary) ${30 - i * 8}%, transparent)`,
                animation: prefersReducedMotion
                  ? 'none'
                  : `pulse ${3 + i * 0.8}s ease-in-out infinite`,
                animationDelay: `${i * 0.6}s`,
              }}
            />
          ))}
          <Wind
            className="w-10 h-10 relative z-10"
            style={{ color: 'var(--primary-dark)', opacity: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Page ───────────────────────────────────────────────────────────────────────
export default function WellnessPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const { suggestion, latestMood } = useMoodPersonalization();

  const filtered = activeCategory === 'all'
    ? ACTIVITIES
    : ACTIVITIES.filter((a) => a.category === activeCategory);

  const handleOpenActivity = (activity) => {
    if (activity.isBreathing) {
      setBreathingOpen(true);
    } else {
      setSelectedActivity(activity);
    }
  };

  return (
    <>
      {/* Breathing exercise overlay */}
      {breathingOpen && (
        <BreathingExercise onClose={() => setBreathingOpen(false)} />
      )}

      {/* Activity detail modal */}
      {selectedActivity && (
        <ActivityDetail
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
        />
      )}

      <div className="space-y-8 pb-12">
        {/* Page Header */}
        <PageHeader
          title="Find Your Calm"
          subtitle="Small moments can make space for a calmer day."
          badge={<Badge variant="seafoam">Wellness Center</Badge>}
        />

        {/* Supporting line */}
        <p
          className="-mt-4 text-sm"
          style={{ color: 'var(--muted-foreground)' }}
        >
          Choose something that feels right for you right now.
        </p>

        {/* Featured Breathing Card — personalized from real mood */}
        <FeaturedWellnessCard onStart={() => setBreathingOpen(true)} suggestion={suggestion} />

        {/* Category Filter */}
        <div>
          <h2
            className="text-base font-semibold mb-4"
            style={{ color: 'var(--foreground)' }}
          >
            Choose What You Need
          </h2>
          <WellnessCategories active={activeCategory} onChange={setActiveCategory} />
        </div>

        {/* Activity Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((activity) => (
            <WellnessActivityCard
              key={activity.id}
              activity={activity}
              onOpen={handleOpenActivity}
            />
          ))}
        </div>

        {/* "Your Rhythm" — honest: no tracking yet */}
        <div
          className="rounded-2xl border p-5 flex items-start gap-4"
          style={{
            background: 'color-mix(in srgb, var(--secondary) 8%, var(--surface))',
            borderColor: 'color-mix(in srgb, var(--secondary) 40%, transparent)',
          }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
          >
            <Wind className="w-4 h-4" style={{ color: 'var(--primary-dark)' }} />
          </div>
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
              Small moments count.
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              Come back whenever you need a pause. There's no pressure, no schedule — just
              whatever feels right when you need it.
            </p>
          </div>
        </div>

        {/* Supportive footer */}
        <p
          className="text-[11px] text-center"
          style={{ color: 'var(--muted-foreground)' }}
        >
          MindFul wellness activities are for general wellbeing and self-reflection.
          They are not a substitute for professional medical care.
        </p>
      </div>
    </>
  );
}
