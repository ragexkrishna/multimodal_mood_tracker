/**
 * journalUtils.js
 * Date formatting and other pure utilities for the Journal.
 * Keeps formatting logic out of components.
 */

/**
 * Format a journal entry date string into a human-friendly label.
 * Examples:
 *   "Today · 8:42 PM"
 *   "Yesterday · 6:15 PM"
 *   "September 7 · 9:20 PM"
 */
export function formatJournalDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const entryDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());

    const time = d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    if (entryDay.getTime() === today.getTime()) return `Today · ${time}`;
    if (entryDay.getTime() === yesterday.getTime()) return `Yesterday · ${time}`;

    const dateLabel = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    return `${dateLabel} · ${time}`;
  } catch {
    return dateStr;
  }
}

/**
 * Return a short excerpt of a journal entry (first ~120 chars, trimmed to word boundary).
 */
export function getExcerpt(text, maxLength = 120) {
  if (!text) return '';
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  const truncated = clean.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  return (lastSpace > 80 ? truncated.slice(0, lastSpace) : truncated) + '…';
}

/**
 * Count words in a string.
 */
export function wordCount(text) {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}
