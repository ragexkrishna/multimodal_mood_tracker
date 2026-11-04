/**
 * useMoodHistory.js
 * Custom hook to fetch and manage the user's mood history.
 * Centralizes all data fetching for the My Mood page.
 */
import { useState, useEffect, useCallback } from 'react';
import { getMoodHistory } from '../../services/api';

// Map mood label → numeric visualization position (NOT a clinical score)
export const MOOD_TO_POS = {
  happy: 3,
  neutral: 2,
  sad: 1,
};

// Map mood → display label
export const MOOD_LABEL = {
  happy: 'Happy',
  neutral: 'Neutral',
  sad: 'Sad',
};

// Map mood → Calm Waters color token
export const MOOD_COLOR = {
  happy: 'var(--primary)',
  neutral: 'var(--lavender)',
  sad: 'var(--coral)',
};

export default function useMoodHistory(range = null) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMoodHistory(range);
      setHistory(data?.history ?? []);
    } catch (err) {
      setError(err.message || 'Unable to load mood history.');
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  // Filter history to a date range on the frontend (fallback if backend hasn't filtered)
  const getFilteredHistory = useCallback(
    (rangeKey) => {
      if (!rangeKey) return history;
      const days = { '7d': 7, '30d': 30, '3m': 91, '6m': 182 }[rangeKey] ?? 30;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      return history.filter((entry) => {
        try {
          return new Date(entry.timestamp || entry.date) >= cutoff;
        } catch {
          return true;
        }
      });
    },
    [history],
  );

  // Build chart-ready data array (oldest → newest for left-to-right chart flow)
  const getChartData = useCallback(
    (rangeKey) => {
      const filtered = getFilteredHistory(rangeKey);
      return [...filtered].reverse().map((entry) => ({
        date: entry.date,
        timestamp: entry.timestamp,
        moodPos: MOOD_TO_POS[entry.mood] ?? MOOD_TO_POS.neutral,
        moodLabel: MOOD_LABEL[entry.mood] ?? entry.mood,
        mood: entry.mood,
        signals: (entry.signals_used ?? []).join(', '),
      }));
    },
    [getFilteredHistory],
  );

  // Today's most recent check-in (first entry since history is newest-first)
  const todayEntry = history.find((entry) => {
    try {
      const d = new Date(entry.timestamp || entry.date);
      const today = new Date();
      return (
        d.getFullYear() === today.getFullYear() &&
        d.getMonth() === today.getMonth() &&
        d.getDate() === today.getDate()
      );
    } catch {
      return false;
    }
  }) ?? null;

  // Mood distribution counts
  const moodDistribution = history.reduce((acc, entry) => {
    const m = entry.mood || 'neutral';
    acc[m] = (acc[m] ?? 0) + 1;
    return acc;
  }, {});

  // Pattern insight helpers
  const uniqueDays = new Set(history.map((e) => e.date)).size;
  const mostCommonMood = Object.entries(moodDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    history,
    loading,
    error,
    reload: load,
    todayEntry,
    moodDistribution,
    uniqueDays,
    mostCommonMood,
    getChartData,
    getFilteredHistory,
  };
}
