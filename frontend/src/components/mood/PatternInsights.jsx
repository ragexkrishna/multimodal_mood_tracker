/**
 * PatternInsights.jsx
 * Generates simple, factual observations from real check-in data.
 * Only shows an insight when the data actually supports it.
 * Never makes psychological conclusions from limited data.
 */
import React from 'react';
import { Sparkles } from 'lucide-react';
import { MOOD_LABEL } from './useMoodHistory';

function buildInsights(history, mostCommonMood, uniqueDays) {
  const insights = [];

  if (!history.length) return insights;

  // Insight 1: Number of unique check-in days
  if (uniqueDays >= 2) {
    const thisMonth = history.filter((e) => {
      try {
        const d = new Date(e.timestamp || e.date);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      } catch {
        return false;
      }
    }).length;

    if (thisMonth > 0) {
      insights.push(`You've checked in ${thisMonth} time${thisMonth !== 1 ? 's' : ''} this month.`);
    } else {
      insights.push(`You've checked in on ${uniqueDays} different day${uniqueDays !== 1 ? 's' : ''}.`);
    }
  }

  // Insight 2: Most common mood
  if (mostCommonMood && history.length >= 2) {
    const label = MOOD_LABEL[mostCommonMood] ?? mostCommonMood;
    insights.push(`${label} was your most frequently recorded check-in mood.`);
  }

  // Insight 3: Day-of-week pattern (only if enough data)
  if (history.length >= 5) {
    const dayCounts = {};
    history.forEach((e) => {
      try {
        const day = new Date(e.timestamp || e.date).toLocaleDateString('en-US', { weekday: 'long' });
        dayCounts[day] = (dayCounts[day] ?? 0) + 1;
      } catch {
        /* skip */
      }
    });
    const topDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
    if (topDay && topDay[1] >= 2) {
      insights.push(`You tend to check in more often on ${topDay[0]}s.`);
    }
  }

  return insights;
}

export default function PatternInsights({ history, mostCommonMood, uniqueDays }) {
  const insights = buildInsights(history, mostCommonMood, uniqueDays);
  const hasEnoughData = history.length >= 2;

  return (
    <div
      className="rounded-2xl border p-6"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4" style={{ color: 'var(--primary)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          Discover Your Patterns
        </h3>
      </div>

      {!hasEnoughData || insights.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Keep checking in to discover patterns over time. Patterns appear once you
          have a few days of history.
        </p>
      ) : (
        <ul className="space-y-3">
          {insights.map((insight, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-sm p-3 rounded-xl"
              style={{
                background: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                color: 'var(--foreground)',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
                style={{ background: 'var(--primary)' }}
              />
              {insight}
            </li>
          ))}
        </ul>
      )}

      <p
        className="text-[11px] mt-4 pt-4 border-t"
        style={{ color: 'var(--muted-foreground)', borderColor: 'var(--border)' }}
      >
        Patterns are based on your recorded check-ins only. These are descriptive
        observations, not predictions or medical assessments.
      </p>
    </div>
  );
}
