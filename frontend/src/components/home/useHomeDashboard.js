/**
 * useHomeDashboard.js
 *
 * Single hook that powers the entire HomePage with real API data.
 * Fetches mood history and journal entries, derives dashboard state.
 *
 * Replaces all mockData usage in HomePage.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { getMoodHistory, getJournalEntries } from '../../services/api';

// ── Mood → numeric Y score for chart ──────────────────────────────────────────
// Non-clinical mapping for the qualitative Y axis in MoodChart.
const MOOD_SCORE = {
  great: 90,
  good: 75,
  okay: 55,
  low: 35,
  difficult: 20,
};

// ── Mood label for display ─────────────────────────────────────────────────────
const MOOD_DISPLAY = {
  great: 'Great',
  good: 'Good',
  okay: 'Okay',
  low: 'Low',
  difficult: 'Difficult',
};

// ── Format a timestamp string → "9:15 AM" ─────────────────────────────────────
function formatTime(isoOrDateStr) {
  try {
    const d = new Date(isoOrDateStr);
    if (isNaN(d)) return '';
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  } catch { return ''; }
}

// ── Format a timestamp string → "Today, 9:15 AM" / "Yesterday, …" / "Mon, …" ─
function formatActivityTime(isoOrDateStr) {
  try {
    const d = new Date(isoOrDateStr);
    if (isNaN(d)) return '';
    const now = new Date();
    const isToday =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      d.getFullYear() === yesterday.getFullYear() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getDate() === yesterday.getDate();
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (isToday) return `Today, ${time}`;
    if (isYesterday) return `Yesterday, ${time}`;
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch { return ''; }
}

// ── Check if a date is "today" ─────────────────────────────────────────────────
function isToday(isoOrDateStr) {
  try {
    const d = new Date(isoOrDateStr);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  } catch { return false; }
}

// ── Map history to 7-day rhythm dots (Mon-Sun current week) ────────────────────
function buildRhythmDays(history) {
  const now = new Date();
  // Start of week (Monday)
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, …
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);

  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Build a Set of 'YYYY-MM-DD' dates that have check-ins
  const checkinDates = new Set(
    history.map((h) => {
      const d = new Date(h.timestamp || h.date || '');
      return isNaN(d) ? '' : d.toDateString();
    })
  );

  return DAY_LABELS.map((label, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const isPast = day <= now;
    return {
      label,
      completed: isPast && checkinDates.has(day.toDateString()),
      isToday:
        day.getFullYear() === now.getFullYear() &&
        day.getMonth() === now.getMonth() &&
        day.getDate() === now.getDate(),
    };
  });
}

// ── Map history array to chart-compatible array ────────────────────────────────
function buildChartData(history, days = 7) {
  if (!history.length) return [];
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setDate(now.getDate() - (days - 1));
  cutoff.setHours(0, 0, 0, 0);

  return history
    .filter((h) => {
      const d = new Date(h.timestamp || h.date || '');
      return !isNaN(d) && d >= cutoff;
    })
    .sort((a, b) => new Date(a.timestamp || a.date) - new Date(b.timestamp || b.date))
    .map((h) => {
      const d = new Date(h.timestamp || h.date || '');
      const mood = (h.mood || '').toLowerCase();
      return {
        day: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        score: MOOD_SCORE[mood] ?? 55,
        state: MOOD_DISPLAY[mood] ?? h.mood ?? 'Okay',
      };
    });
}

// ── Default disclaimer ─────────────────────────────────────────────────────────
const DISCLAIMER = 'AI estimate · Not a medical diagnosis';

// ── Main hook ─────────────────────────────────────────────────────────────────
export default function useHomeDashboard() {
  const [history, setHistory] = useState([]);
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [moodData, journalData] = await Promise.all([
        getMoodHistory('30d').catch(() => ({ history: [] })),
        getJournalEntries().catch(() => []),
      ]);
      setHistory(moodData?.history ?? []);
      // journal API may return an array or { entries: [...] }
      const entries = Array.isArray(journalData)
        ? journalData
        : (journalData?.entries ?? []);
      setJournals(entries);
    } catch {
      setError('Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Derived values ─────────────────────────────────────────────────────────

  // Today's Tide — from the most recent check-in (newest first)
  const todayEntry = useMemo(() => {
    const sorted = [...history].sort(
      (a, b) => new Date(b.timestamp || b.date) - new Date(a.timestamp || a.date)
    );
    return sorted[0] ?? null;
  }, [history]);

  const hasCheckedInToday = useMemo(
    () => todayEntry != null && isToday(todayEntry.timestamp || todayEntry.date),
    [todayEntry]
  );

  const todaysTide = useMemo(() => {
    if (!todayEntry) return { disclaimer: DISCLAIMER };
    const mood = (todayEntry.mood || '').toLowerCase();
    const displayMood = MOOD_DISPLAY[mood] ?? todayEntry.mood ?? 'Okay';
    const ts = todayEntry.timestamp || todayEntry.date;
    return {
      state: displayMood,
      summary: todayEntry.notes
        ? `"${todayEntry.notes}"`
        : `Your ${displayMood.toLowerCase()} tide was recorded from your check-in.`,
      confidence: todayEntry.confidence != null
        ? Math.round(todayEntry.confidence * 100)
        : null,
      completedAt: formatTime(ts),
      disclaimer: DISCLAIMER,
    };
  }, [todayEntry]);

  // YourRhythm — 7-day check-in presence
  const rhythmDays = useMemo(() => buildRhythmDays(history), [history]);

  // MoodChart — 7d + 30d data
  const chartData7d = useMemo(() => buildChartData(history, 7), [history]);
  const chartData30d = useMemo(() => buildChartData(history, 30), [history]);
  const hasRealChartData = chartData7d.length > 0 || chartData30d.length > 0;

  // RecentActivity — merge check-ins + journal entries, newest first
  const recentActivity = useMemo(() => {
    const items = [];

    history.slice(0, 5).forEach((h, i) => {
      const ts = h.timestamp || h.date || '';
      const mood = (h.mood || '').toLowerCase();
      items.push({
        id: `checkin-${i}`,
        timeLabel: formatActivityTime(ts),
        title: 'Check-In',
        detail: `Mood: ${MOOD_DISPLAY[mood] ?? h.mood ?? 'Recorded'}`,
        icon: 'smile',
        _ts: new Date(ts).getTime(),
      });
    });

    journals.slice(0, 5).forEach((j, i) => {
      const ts = j.date || j.created_at || '';
      items.push({
        id: `journal-${i}`,
        timeLabel: formatActivityTime(ts),
        title: 'Journal Entry',
        detail: j.entry
          ? j.entry.slice(0, 50) + (j.entry.length > 50 ? '…' : '')
          : 'Personal reflection',
        icon: 'book',
        _ts: new Date(ts).getTime(),
      });
    });

    return items
      .filter((a) => a.timeLabel)
      .sort((a, b) => b._ts - a._ts)
      .slice(0, 5);
  }, [history, journals]);

  return {
    loading,
    error,
    reload: load,
    // Today's Tide
    todaysTide,
    hasCheckedInToday,
    // Chart
    chartData7d,
    chartData30d,
    hasRealChartData,
    // Rhythm
    rhythmDays,
    // Recent Activity
    recentActivity,
    hasAnyHistory: history.length > 0,
  };
}
