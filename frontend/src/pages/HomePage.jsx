import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import CheckInHero from '../components/home/CheckInHero';
import TodaysTide from '../components/home/TodaysTide';
import MoodChart from '../components/home/MoodChart';
import QuickActions from '../components/home/QuickActions';
import YourRhythm from '../components/home/YourRhythm';
import GentleNudge from '../components/home/GentleNudge';
import RecentActivity from '../components/home/RecentActivity';
import useHomeDashboard from '../components/home/useHomeDashboard';
import { Calendar } from 'lucide-react';

// ─── Greeting Header ───────────────────────────────────────────────────────

function GreetingHeader({ userName }) {
  const { greeting, sub } = useMemo(() => {
    const h = new Date().getHours();
    if (h < 5)  return { greeting: 'Good night',    sub: 'Rest well.' };
    if (h < 12) return { greeting: 'Good morning',  sub: 'Take a moment to check in with yourself.' };
    if (h < 17) return { greeting: 'Good afternoon', sub: 'How has your day been so far?' };
    if (h < 21) return { greeting: 'Good evening',  sub: 'Take a breath before winding down.' };
    return       { greeting: 'Good evening',  sub: 'A quiet moment before the day ends.' };
  }, []);

  const dateLabel = useMemo(() =>
    new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }),
  []);

  const displayName = userName
    ? userName.charAt(0).toUpperCase() + userName.slice(1)
    : '';

  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[var(--foreground)] tracking-tight">
          {greeting}{displayName ? `, ${displayName}` : ''}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">{sub}</p>
      </div>

      <div
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border shrink-0 self-start sm:self-auto"
        style={{
          background: 'var(--surface-elevated)',
          borderColor: 'var(--border)',
          color: 'var(--muted-foreground)',
        }}
        aria-label={`Today's date: ${dateLabel}`}
      >
        <Calendar className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
        {dateLabel}
      </div>
    </header>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

/**
 * HomePage
 *
 * All dashboard data is powered by real FastAPI endpoints via useHomeDashboard.
 * No mock data is displayed — every widget shows an empty state when no real
 * data exists.
 */
export default function HomePage() {
  const { user } = useAuth();
  const userName = user?.name ?? '';

  const {
    loading,
    todaysTide,
    hasCheckedInToday,
    chartData7d,
    chartData30d,
    hasRealChartData,
    rhythmDays,
    recentActivity,
  } = useHomeDashboard();

  return (
    <main className="space-y-6 pb-8">
      {/* 1. Dynamic greeting */}
      <GreetingHeader userName={userName} />

      {/* 2. Hero — Check-In CTA */}
      <CheckInHero />

      {/* 3. Quick Actions */}
      <QuickActions />

      {/* 4. Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left column — Mood chart + Recent activity (takes 2/3 on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <MoodChart
            data7d={chartData7d}
            data30d={chartData30d}
            isRealData={hasRealChartData}
            isLoading={loading}
          />
          <RecentActivity items={recentActivity} isLoading={loading} />
        </div>

        {/* Right column — supporting cards (1/3 on desktop) */}
        <div className="space-y-5">
          <TodaysTide
            tide={todaysTide}
            hasCheckedIn={hasCheckedInToday}
            isLoading={loading}
          />
          <YourRhythm days={rhythmDays} isLoading={loading} />
          <GentleNudge />
        </div>
      </div>
    </main>
  );
}
