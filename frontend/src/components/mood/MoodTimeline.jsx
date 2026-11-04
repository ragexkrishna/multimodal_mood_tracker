/**
 * MoodTimeline.jsx
 * Smooth Recharts area chart visualizing the user's mood history over time.
 *
 * Mood labels map to visualization positions (NOT clinical scores):
 *   happy → 3, neutral → 2, sad → 1
 *
 * The tooltip always shows the human-readable mood label, never the numeric position.
 */
import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Activity } from 'lucide-react';
import MoodRangeSelector from './MoodRangeSelector';

// ── Custom Tooltip ──────────────────────────────────────────────────────────
function MoodTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0]?.payload;
  if (!entry) return null;

  let displayDate = label;
  try {
    displayDate = new Date(entry.timestamp || label).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    /* keep label */
  }

  return (
    <div
      className="rounded-xl px-4 py-3 text-sm shadow-lg border"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--foreground)',
        minWidth: 140,
      }}
    >
      <p className="font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
        {displayDate}
      </p>
      <p style={{ color: 'var(--muted-foreground)' }}>
        Mood:{' '}
        <span className="font-semibold" style={{ color: 'var(--primary-dark)' }}>
          {entry.moodLabel}
        </span>
      </p>
      {entry.signals && (
        <p className="text-[11px] mt-1" style={{ color: 'var(--muted-foreground)' }}>
          via {entry.signals}
        </p>
      )}
    </div>
  );
}

// ── Custom Dot (small circle on each data point) ────────────────────────────
function MoodDot(props) {
  const { cx, cy, payload } = props;
  const fill =
    payload?.mood === 'happy'
      ? 'var(--primary)'
      : payload?.mood === 'sad'
      ? 'var(--coral)'
      : 'var(--lavender)';

  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill={fill}
      stroke="var(--surface)"
      strokeWidth={2}
    />
  );
}

// ── X-Axis Tick formatter ────────────────────────────────────────────────────
function formatXTick(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// ── Y-Axis Tick formatter (position → label) ─────────────────────────────────
function formatYTick(pos) {
  if (pos === 3) return 'Happy';
  if (pos === 2) return 'Neutral';
  if (pos === 1) return 'Sad';
  return '';
}

// ── Component ────────────────────────────────────────────────────────────────
export default function MoodTimeline({ chartData, range, onRangeChange }) {
  const hasData = chartData && chartData.length > 0;

  return (
    <div
      className="rounded-2xl border"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header */}
      <div className="px-6 pt-6 pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4" style={{ color: 'var(--primary)' }} />
          <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
            Your Mood Timeline
          </h3>
        </div>
        <MoodRangeSelector selected={range} onChange={onRangeChange} />
      </div>

      {/* Chart area */}
      <div className="px-2 pt-4 pb-4" aria-label="Mood timeline chart">
        {!hasData ? (
          <div
            className="flex items-center justify-center h-48 text-sm"
            style={{ color: 'var(--muted-foreground)' }}
          >
            No check-ins in this period. Try a wider range.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatXTick}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />

              <YAxis
                domain={[0.5, 3.5]}
                ticks={[1, 2, 3]}
                tickFormatter={formatYTick}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
                width={58}
              />

              <Tooltip
                content={<MoodTooltip />}
                cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '4 2' }}
              />

              {/* Reference lines at each mood level */}
              <ReferenceLine y={1} stroke="var(--border)" strokeDasharray="3 3" />
              <ReferenceLine y={2} stroke="var(--border)" strokeDasharray="3 3" />
              <ReferenceLine y={3} stroke="var(--border)" strokeDasharray="3 3" />

              <Area
                type="monotone"
                dataKey="moodPos"
                stroke="var(--primary-dark)"
                strokeWidth={2.5}
                fill="url(#moodGradient)"
                dot={<MoodDot />}
                activeDot={{ r: 6, stroke: 'var(--surface)', strokeWidth: 2 }}
                isAnimationActive
                animationDuration={600}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Disclaimer */}
      <div
        className="px-6 pb-4 text-[11px]"
        style={{ color: 'var(--muted-foreground)' }}
      >
        Visualization positions represent check-in mood labels — not clinical measurements.
        AI estimate · Not a medical diagnosis.
      </div>
    </div>
  );
}
