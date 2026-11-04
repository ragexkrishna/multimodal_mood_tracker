/**
 * MoodPage.jsx  —  /mood
 *
 * "Your Mood" — helps the user understand their emotional rhythm over time.
 * Product philosophy: "Understand your rhythm, not judge your mood."
 *
 * Uses ONLY real check-in data from GET /api/mood/history.
 * No fake charts, no invented analytics.
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

// Mood-specific components
import useMoodHistory from '../components/mood/useMoodHistory';
import MoodEmptyState from '../components/mood/MoodEmptyState';
import TodaysTideSummary from '../components/mood/TodaysTideSummary';
import MoodTimeline from '../components/mood/MoodTimeline';
import MoodSummary from '../components/mood/MoodSummary';
import MoodMix from '../components/mood/MoodMix';
import PatternInsights from '../components/mood/PatternInsights';
import RecentCheckIns from '../components/mood/RecentCheckIns';

// ── Skeleton loading placeholders ──────────────────────────────────────────────
function SkeletonCard({ height = 'h-32' }) {
  return (
    <div
      className={`rounded-2xl border animate-pulse ${height}`}
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="p-6 space-y-3">
        <div
          className="h-3 w-1/3 rounded-full"
          style={{ background: 'var(--border)' }}
        />
        <div
          className="h-5 w-2/3 rounded-full"
          style={{ background: 'var(--border)' }}
        />
        <div
          className="h-3 w-1/2 rounded-full"
          style={{ background: 'var(--border)' }}
        />
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6">
      <SkeletonCard height="h-28" />
      <SkeletonCard height="h-72" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SkeletonCard height="h-40" />
        <SkeletonCard height="h-40" />
      </div>
      <SkeletonCard height="h-52" />
    </div>
  );
}

// ── Error state ────────────────────────────────────────────────────────────────
function ErrorState({ onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5 text-center">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center"
        style={{
          background: 'color-mix(in srgb, var(--coral) 12%, transparent)',
          border: '2px solid color-mix(in srgb, var(--coral) 30%, transparent)',
        }}
      >
        <AlertTriangle className="w-6 h-6" style={{ color: 'var(--coral)' }} />
      </div>
      <div>
        <p className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          Your mood history couldn't be loaded.
        </p>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
          Let's try again.
        </p>
      </div>
      <Button variant="secondary" icon={RefreshCw} onClick={onRetry}>
        Try Again
      </Button>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function MoodPage() {
  const navigate = useNavigate();
  const [range, setRange] = useState('30d');

  const {
    history,
    loading,
    error,
    reload,
    todayEntry,
    moodDistribution,
    uniqueDays,
    mostCommonMood,
    getChartData,
  } = useMoodHistory(); // fetch all history once, filter on frontend

  const chartData = getChartData(range);
  const totalEntries = history.length;
  const hasAnyHistory = totalEntries > 0;

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <PageHeader
        title="Your Mood"
        subtitle="Notice your emotional rhythm over time."
        badge={<Badge variant="teal">Every day can have a different tide.</Badge>}
        action={
          !loading && hasAnyHistory ? (
            <Button
              variant="ghost"
              size="sm"
              icon={RefreshCw}
              onClick={reload}
              aria-label="Refresh mood history"
            >
              Refresh
            </Button>
          ) : null
        }
      />

      {/* Loading */}
      {loading && <LoadingState />}

      {/* Error */}
      {!loading && error && <ErrorState onRetry={reload} />}

      {/* Empty state — no history at all */}
      {!loading && !error && !hasAnyHistory && <MoodEmptyState />}

      {/* Main content — user has history */}
      {!loading && !error && hasAnyHistory && (
        <>
          {/* 1. Today's Tide */}
          <TodaysTideSummary todayEntry={todayEntry} />

          {/* 2. Mood Timeline */}
          <MoodTimeline
            chartData={chartData}
            range={range}
            onRangeChange={setRange}
          />

          {/* 3. Summary + Mix side-by-side on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MoodSummary
              history={history}
              uniqueDays={uniqueDays}
              mostCommonMood={mostCommonMood}
            />
            <MoodMix
              moodDistribution={moodDistribution}
              totalEntries={totalEntries}
            />
          </div>

          {/* 4. Pattern Insights */}
          <PatternInsights
            history={history}
            mostCommonMood={mostCommonMood}
            uniqueDays={uniqueDays}
          />

          {/* 5. Recent Check-Ins */}
          <RecentCheckIns history={history} limit={10} />
        </>
      )}
    </div>
  );
}
