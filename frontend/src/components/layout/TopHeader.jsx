import React from 'react';
import { Menu, Bell, Calendar, Search } from 'lucide-react';
import Avatar from '../ui/Avatar';
import IconButton from '../ui/IconButton';

export default function TopHeader({ onOpenSidebar }) {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 bg-[var(--surface)] border-b border-[var(--border)] px-4 sm:px-8 py-3 flex items-center justify-between transition-colors duration-200">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-elevated)] lg:hidden transition-colors"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search Input */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] w-60">
          <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          <span>Search entries, insights...</span>
          <span className="ml-auto text-[10px] bg-[var(--surface-elevated)] px-1.5 py-0.5 rounded text-[var(--muted-foreground)] border border-[var(--border)]">⌘K</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--surface-elevated)] text-[var(--muted-foreground)] border border-[var(--border)]">
          <Calendar className="w-3.5 h-3.5 text-[var(--primary-dark)]" />
          {currentDate}
        </span>

        <IconButton
          icon={Bell}
          label="Notifications"
          onClick={() => alert("No new notifications")}
        />

        <div className="h-4 w-px bg-[var(--border)]" />

        <div className="flex items-center gap-2 cursor-pointer">
          <Avatar name="Krishna Shah" size="sm" status="online" />
          <span className="hidden sm:inline text-xs font-medium text-[var(--foreground)]">
            Krishna
          </span>
        </div>
      </div>
    </header>
  );
}
