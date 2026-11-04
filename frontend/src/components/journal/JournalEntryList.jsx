/**
 * JournalEntryList.jsx
 * Skeleton loading, search bar, and entry cards list.
 */
import React from 'react';
import { Search } from 'lucide-react';
import JournalEntryCard from './JournalEntryCard';

// ── Skeleton loader ───────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div
      className="p-4 rounded-xl border animate-pulse"
      style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
    >
      <div
        className="h-2.5 w-1/3 rounded-full mb-3"
        style={{ background: 'var(--border)' }}
      />
      <div
        className="h-3 w-full rounded-full mb-2"
        style={{ background: 'var(--border)' }}
      />
      <div
        className="h-3 w-4/5 rounded-full"
        style={{ background: 'var(--border)' }}
      />
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function JournalEntryList({
  entries,
  loading,
  searchQuery,
  onSearchChange,
  onSelectEntry,
}) {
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
      <div
        className="px-6 py-5 border-b"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
      >
        <h2
          className="text-base font-semibold mb-3"
          style={{ color: 'var(--foreground)' }}
        >
          Past Reflections
        </h2>

        {/* Search field — client-side only */}
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
            style={{ color: 'var(--muted-foreground)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your reflections…"
            aria-label="Search journal entries"
            className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border bg-transparent focus:outline-none transition-colors"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--primary-dark)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
          />
        </div>
      </div>

      {/* Entry list */}
      <div className="p-4 space-y-2.5 max-h-[520px] overflow-y-auto">
        {loading ? (
          // Skeleton loading state
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : entries.length === 0 ? (
          <p
            className="text-sm text-center py-8"
            style={{ color: 'var(--muted-foreground)' }}
          >
            {searchQuery
              ? 'No entries match your search.'
              : 'Your past reflections will appear here.'}
          </p>
        ) : (
          entries.map((entry) => (
            <JournalEntryCard
              key={entry.id}
              entry={entry}
              onClick={onSelectEntry}
            />
          ))
        )}
      </div>

      {!loading && entries.length > 0 && (
        <div
          className="px-6 pb-4 text-[11px]"
          style={{ color: 'var(--muted-foreground)' }}
        >
          {entries.length} entr{entries.length !== 1 ? 'ies' : 'y'} · newest first
        </div>
      )}
    </div>
  );
}
