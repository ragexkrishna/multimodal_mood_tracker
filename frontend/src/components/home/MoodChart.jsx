import React, { useState } from 'react';
import Card from '../ui/Card';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useNavigate } from 'react-router-dom';

// ─── Custom tooltip ────────────────────────────────────────────────────────
function TideTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-xl border px-3 py-2 text-xs shadow-lg"
      style={{
        background: 'var(--surface-elevated)',
        borderColor: 'var(--border)',
        color: 'var(--foreground)',
      }}
    >
      <div className="font-semibold mb-0.5">{d.day}</div>
      <div style={{ color: 'var(--primary)' }}>{d.state}</div>
    </div>
  );
}

// ─── Qualitative Y-axis labels ─────────────────────────────────────────────
const Y_TICKS = [25, 50, 75, 95];
const Y_LABELS = { 25: 'Low', 50: 'Neutral', 75: 'Good', 95: 'Positive' };

// ─── Empty state ───────────────────────────────────────────────────────────
function EmptyChartState({ onNavigate }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 text-center py-8"
      style={{ height: 200 }}
    >
      <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
        Your mood rhythm will appear here after your first check-in.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('/check-in')}
        className="text-xs font-medium px-3 py-1.5 rounded-lg border cursor-pointer transition-colors"
        style={{
          borderColor: 'var(--border)',
          color: 'var(--primary-dark)',
          background: 'var(--surface-elevated)',
        }}
      >
        Start a Check-In
      </button>
    </div>
  );
}

/**
 * MoodChart
 *
 * Displays a smooth Recharts area chart of emotional tone over time.
 * Accepts real `data7d` and `data30d` from useHomeDashboard.
 * Shows an empty state when no check-ins exist.
 *
 * Props:
 *   data7d     — array of { day, score, state }
 *   data30d    — array of { day, score, state }
 *   isRealData — boolean
 *   isLoading  — boolean
 */
export default function MoodChart({
  data7d = [],
  data30d = [],
  isRealData = false,
  isLoading = false,
}) {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState('7D');
  const chartData = timeframe === '7D' ? data7d : data30d;
  const isEmpty = !isLoading && chartData.length === 0;

  return (
    <Card>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--foreground)]">Your Mood</h3>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Your emotional rhythm over time
          </p>
        </div>

        {/* 7D / 30D toggle */}
        <div
          role="group"
          aria-label="Select timeframe"
          className="flex items-center gap-1 p-1 rounded-lg border border-[var(--border)] self-start shrink-0"
          style={{ background: 'var(--surface-elevated)' }}
        >
          {['7D', '30D'].map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              aria-pressed={timeframe === tf}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)] ${
                timeframe === tf
                  ? 'text-[var(--foreground)] shadow-sm'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
              style={
                timeframe === tf
                  ? { background: 'color-mix(in srgb, var(--secondary) 40%, transparent)' }
                  : {}
              }
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart area */}
      <div
        className="w-full rounded-xl px-2 py-3"
        style={{
          height: 200,
          background: 'var(--background)',
          border: '1px solid var(--border)',
        }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-xs text-[var(--muted-foreground)]">Loading…</div>
          </div>
        ) : isEmpty ? (
          <EmptyChartState onNavigate={navigate} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="tideFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--secondary)" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="var(--secondary)" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="4 4"
                opacity={0.5}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                interval="preserveStartEnd"
              />

              <YAxis
                domain={[0, 100]}
                ticks={Y_TICKS}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => Y_LABELS[v] ?? ''}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 9 }}
              />

              <Tooltip content={<TideTooltip />} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />

              <Area
                type="monotone"
                dataKey="score"
                stroke="var(--primary)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#tideFill)"
                dot={false}
                activeDot={{
                  r: 4,
                  fill: 'var(--primary-dark)',
                  strokeWidth: 0,
                }}
                isAnimationActive={true}
                animationDuration={700}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
