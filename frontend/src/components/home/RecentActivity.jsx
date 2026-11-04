import React from 'react';
import Card from '../ui/Card';
import { Smile, BookOpen, Mic } from 'lucide-react';

const ICON_MAP = {
  smile: Smile,
  book: BookOpen,
  mic: Mic,
};

/**
 * RecentActivity
 *
 * A compact list of the user's most recent actions.
 * Props:
 *   items      — array of { id, timeLabel, title, detail, icon } (from useHomeDashboard)
 *   isLoading  — boolean
 */
export default function RecentActivity({
  items = [],
  isLoading = false,
}) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Activity</h3>
        <span className="text-[11px] text-[var(--muted-foreground)]">Last 7 days</span>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--border)]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-[var(--border)] rounded w-3/4" />
                <div className="h-2.5 bg-[var(--border)] rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-[var(--muted-foreground)] text-center py-4">
          No activity yet. Start your first check-in!
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const Icon = ICON_MAP[item.icon] || Smile;
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 p-2.5 rounded-xl border transition-colors duration-150 hover:border-[var(--primary)]/30"
                style={{
                  background: 'var(--background)',
                  borderColor: 'var(--border)',
                }}
              >
                <div
                  className="p-2 rounded-lg shrink-0"
                  style={{
                    background: 'color-mix(in srgb, var(--secondary) 30%, transparent)',
                    color: 'var(--primary)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[var(--foreground)] truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)] truncate">
                    {item.detail}
                  </div>
                </div>

                <span
                  className="text-[10px] font-medium shrink-0 px-2 py-0.5 rounded-full border"
                  style={{
                    color: 'var(--muted-foreground)',
                    borderColor: 'var(--border)',
                    background: 'var(--surface-elevated)',
                  }}
                >
                  {item.timeLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
