/**
 * useJournal.js
 * Central data hook for the Journal page.
 * Handles fetch, create, delete, and local draft state.
 * Never logs journal content to the console.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { getJournalEntries, createJournalEntry, deleteJournalEntry } from '../../services/api';

const DRAFT_KEY = 'mindful_journal_draft';

// ── Helpers ───────────────────────────────────────────────────────────────────

function saveDraftLocally(content) {
  try {
    if (content && content.trim()) {
      localStorage.setItem(DRAFT_KEY, content);
    } else {
      localStorage.removeItem(DRAFT_KEY);
    }
  } catch {
    /* storage not available */
  }
}

function loadDraftLocally() {
  try {
    return localStorage.getItem(DRAFT_KEY) || '';
  } catch {
    return '';
  }
}

function clearDraftLocally() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ok */
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export default function useJournal() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle'|'draft'|'saving'|'saved'|'error'
  const [saveError, setSaveError] = useState(null);

  // Selected entry for detail view
  const [selectedEntry, setSelectedEntry] = useState(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState(null); // entry object to confirm delete
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Autosave timer ref
  const draftTimerRef = useRef(null);

  // ── Load entries ──────────────────────────────────────────────────────────
  const loadEntries = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getJournalEntries();
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError("We couldn't open your journal. Let's try again.");
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  // ── Open editor ───────────────────────────────────────────────────────────
  const openEditor = useCallback(() => {
    const draft = loadDraftLocally();
    setDraftContent(draft);
    setSaveStatus(draft ? 'draft' : 'idle');
    setSaveError(null);
    setEditorOpen(true);
    setSelectedEntry(null); // close detail if open
  }, []);

  const closeEditor = useCallback(() => {
    setEditorOpen(false);
    // Keep draft in localStorage — user can return to it
  }, []);

  const discardDraft = useCallback(() => {
    clearDraftLocally();
    setDraftContent('');
    setSaveStatus('idle');
    setEditorOpen(false);
  }, []);

  // ── Draft autosave (local only) ───────────────────────────────────────────
  const handleDraftChange = useCallback((content) => {
    setDraftContent(content);
    setSaveStatus('saving');

    clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      saveDraftLocally(content);
      setSaveStatus(content.trim() ? 'draft' : 'idle');
    }, 600);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => clearTimeout(draftTimerRef.current);
  }, []);

  // ── Save to backend ───────────────────────────────────────────────────────
  const saveEntry = useCallback(async () => {
    if (!draftContent.trim()) return;
    setSaveStatus('saving');
    setSaveError(null);
    try {
      const newEntry = await createJournalEntry(draftContent.trim());
      clearDraftLocally();
      setDraftContent('');
      setSaveStatus('saved');
      setEditorOpen(false);
      // Reload the list — prepend locally for instant feedback then confirm
      setEntries((prev) => [newEntry, ...prev]);
      // Re-fetch after brief delay to sync IDs (CSV row-index may shift)
      setTimeout(loadEntries, 800);
    } catch (err) {
      setSaveStatus('error');
      setSaveError("Couldn't save your entry. Please try again.");
    }
  }, [draftContent, loadEntries]);

  // ── Select entry for detail ───────────────────────────────────────────────
  const selectEntry = useCallback((entry) => {
    setSelectedEntry(entry);
    setEditorOpen(false); // close editor if open
  }, []);

  const closeDetail = useCallback(() => {
    setSelectedEntry(null);
  }, []);

  // ── Delete ────────────────────────────────────────────────────────────────
  const requestDelete = useCallback((entry) => {
    setDeleteTarget(entry);
    setDeleteError(null);
  }, []);

  const cancelDelete = useCallback(() => {
    setDeleteTarget(null);
    setDeleteError(null);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteJournalEntry(deleteTarget.id);
      setEntries((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      setDeleteTarget(null);
      if (selectedEntry?.id === deleteTarget.id) {
        setSelectedEntry(null);
      }
      // Re-fetch to re-sync IDs
      setTimeout(loadEntries, 400);
    } catch (err) {
      setDeleteError("Couldn't delete that entry. Please try again.");
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, selectedEntry, loadEntries]);

  // ── Search (client-side only, never sends content to backend) ────────────
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEntries = searchQuery.trim()
    ? entries.filter((e) =>
        e.entry.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : entries;

  return {
    // List state
    entries,
    filteredEntries,
    loading,
    loadError,
    loadEntries,

    // Editor
    editorOpen,
    openEditor,
    closeEditor,
    discardDraft,
    draftContent,
    handleDraftChange,
    saveStatus,
    saveError,
    saveEntry,

    // Detail view
    selectedEntry,
    selectEntry,
    closeDetail,

    // Delete
    deleteTarget,
    deleting,
    deleteError,
    requestDelete,
    cancelDelete,
    confirmDelete,

    // Search
    searchQuery,
    setSearchQuery,
  };
}
