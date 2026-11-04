import React from 'react';
import Card from '../ui/Card';
import { Bell } from 'lucide-react';

export default function NudgeSettingsCard() {
  return (
    <Card>
      <div className="flex items-center gap-2.5 mb-3 border-b border-[var(--border)] pb-3">
        <Bell className="w-4 h-4 text-[var(--primary)]" />
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Gentle Nudges</h3>
      </div>

      <p className="text-xs text-[var(--muted-foreground)] mb-4 leading-relaxed">
        Positioned as optional, adjustable check-ins — respecting your space and attention.
      </p>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">Daily Check-In Nudge</div>
            <div className="text-xs text-[var(--muted-foreground)]">"A quiet moment for a check-in, whenever you're ready"</div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="time"
              defaultValue="09:00"
              className="bg-[var(--background)] border border-[var(--border)] rounded-md px-2 py-1 text-xs text-[var(--foreground)]"
            />
            <input type="checkbox" defaultChecked className="w-4 h-4 accent-[var(--primary)]" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">Journal Reflection Prompt</div>
            <div className="text-xs text-[var(--muted-foreground)]">"Take 2 minutes to jot down a evening thought"</div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="time"
              defaultValue="20:00"
              className="bg-[var(--background)] border border-[var(--border)] rounded-md px-2 py-1 text-xs text-[var(--foreground)]"
            />
            <input type="checkbox" defaultChecked className="w-4 h-4 accent-[var(--primary)]" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">Evening Wind-Down Nudge</div>
            <div className="text-xs text-[var(--muted-foreground)]">"Time for a relaxing breathing reset before sleep"</div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="time"
              defaultValue="21:30"
              className="bg-[var(--background)] border border-[var(--border)] rounded-md px-2 py-1 text-xs text-[var(--foreground)]"
            />
            <input type="checkbox" defaultChecked className="w-4 h-4 accent-[var(--primary)]" />
          </div>
        </div>
      </div>
    </Card>
  );
}
