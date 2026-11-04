/**
 * JournalPage.jsx  —  /journal
 *
 * "A quiet place to put your thoughts into words."
 *
 * Uses ONLY real journal data from:
 *   GET  /api/journal     — list entries (newest first)
 *   POST /api/journal     — create entry
 *   DELETE /api/journal/{id} — remove entry
 *
 * Edit is NOT available (backend has no PUT/PATCH for journal).
 * No fake entries. No public sharing. No mood claims from journal text.
 */
import React from 'react';
import { Plus, RefreshCw, AlertTriangle, BookOpen } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

// Journal components
import useJournal from '../components/journal/useJournal';
import JournalEditor from '../components/journal/JournalEditor';
import JournalEntryList from '../components/journal/JournalEntryList';
import JournalEntryDetail from '../components/journal/JournalEntryDetail';
import JournalEmptyState from '../components/journal/JournalEmptyState';
import DeleteEntryDialog from '../components/journal/DeleteEntryDialog';

// ── Skeleton for loading state ─────────────────────────────────────────────────
function PageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div
        className="h-24 rounded-2xl border"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      />
      <div
        className="h-48 rounded-2xl border"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      />
    </div>
  );
}

// ── Error state ────────────────────────────────────────────────────────────────
function ErrorState({ onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5 text-center px-4">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center"
        style={{
          background: 'color-mix(in srgb, var(--coral) 10%, transparent)',
          border: '2px solid color-mix(in srgb, var(--coral) 25%, transparent)',
        }}
      >
        <AlertTriangle className="w-6 h-6" style={{ color: 'var(--coral)' }} />
      </div>
      <div>
        <p className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
          We couldn't open your journal.
        </p>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
          Let's try again.
        </p>
      </div>
      <Button variant="secondary" icon={RefreshCw} onClick={onRetry}>
        Try Again
      </Button>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function JournalPage() {
  const journal = useJournal();

  const {
    entries,
    filteredEntries,
    loading,
    loadError,
    loadEntries,

    editorOpen,
    openEditor,
    closeEditor,
    discardDraft,
    draftContent,
    handleDraftChange,
    saveStatus,
    saveError,
    saveEntry,

    selectedEntry,
    selectEntry,
    closeDetail,

    deleteTarget,
    deleting,
    deleteError,
    requestDelete,
    cancelDelete,
    confirmDelete,

    searchQuery,
    setSearchQuery,
  } = journal;

  const hasEntries = entries.length > 0;
  const isSaving = saveStatus === 'saving';

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <PageHeader
        title="Your Journal"
        subtitle="A quiet place to put your thoughts into words."
        badge={<Badge variant="seafoam" icon={BookOpen}>Private</Badge>}
        action={
          !editorOpen && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={openEditor}
              aria-label="Write a new journal entry"
            >
              New Entry
            </Button>
          )
        }
      />

      {/* Loading */}
      {loading && <PageSkeleton />}

      {/* Error */}
      {!loading && loadError && <ErrorState onRetry={loadEntries} />}

      {/* Content */}
      {!loading && !loadError && (
        <>
          {/* Editor — shown above the list when open */}
          {editorOpen && (
            <div className="max-w-2xl">
              <JournalEditor
                content={draftContent}
                onChange={handleDraftChange}
                onSave={saveEntry}
                onCancel={closeEditor}
                onDiscard={discardDraft}
                saveStatus={saveStatus}
                saveError={saveError}
                isSaving={isSaving}
              />
            </div>
          )}

          {/* Empty state */}
          {!hasEntries && !editorOpen && (
            <JournalEmptyState onNewEntry={openEditor} />
          )}

          {/* Main layout: detail + list side by side on desktop */}
          {hasEntries && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Entry detail — takes up more space on desktop */}
              <div className="lg:col-span-3 space-y-4">
                {selectedEntry ? (
                  <JournalEntryDetail
                    entry={selectedEntry}
                    onClose={closeDetail}
                    onDelete={requestDelete}
                  />
                ) : (
                  !editorOpen && (
                    /* Prompt card when no entry is selected */
                    <div
                      className="rounded-2xl border p-8 flex flex-col items-center justify-center text-center min-h-[260px]"
                      style={{
                        background: 'var(--surface)',
                        borderColor: 'var(--border)',
                        boxShadow: 'var(--shadow-card)',
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
                        style={{
                          background: 'color-mix(in srgb, var(--secondary) 30%, transparent)',
                        }}
                      >
                        <BookOpen className="w-5 h-5" style={{ color: 'var(--primary-dark)' }} />
                      </div>
                      <p className="text-sm font-medium mb-1" style={{ color: 'var(--foreground)' }}>
                        Select a reflection to read it
                      </p>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                        or write a new one above.
                      </p>
                    </div>
                  )
                )}
              </div>

              {/* Entry list — sidebar on desktop */}
              <div className="lg:col-span-2">
                <JournalEntryList
                  entries={filteredEntries}
                  loading={loading}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSelectEntry={selectEntry}
                />
              </div>
            </div>
          )}

          {/* Refresh button (only when content is loaded) */}
          {hasEntries && (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                icon={RefreshCw}
                onClick={loadEntries}
                aria-label="Refresh journal entries"
              >
                Refresh
              </Button>
            </div>
          )}
        </>
      )}

      {/* Delete confirmation dialog (portal-style, fixed overlay) */}
      <DeleteEntryDialog
        isOpen={!!deleteTarget}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
        deleting={deleting}
        error={deleteError}
      />
    </div>
  );
}
