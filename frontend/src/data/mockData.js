/**
 * mockData.js
 *
 * Frontend-only placeholder data for development.
 * Replace all of this with real API calls (FastAPI endpoints) when the
 * backend is connected.  Every export is labelled with its future API route.
 *
 * To simulate different states, toggle `hasCompletedCheckin` and
 * `isFirstTimeUser` below.
 */

// ─── User ──────────────────────────────────────────────────────────────────
// Future: GET /api/user/profile
export const mockUserData = {
  name: 'Krishna',
  fullName: 'Krishna Shah',
  isFirstTimeUser: false,      // true  → first-time empty state
  hasCompletedCheckin: true,   // false → today's tide empty state
};

// ─── Today's Tide ──────────────────────────────────────────────────────────
// Future: GET /api/checkin/today
export const mockTodaysTide = {
  state: 'Calm & Focused',
  summary:
    'Your recent signals suggest a relatively balanced pattern. Your vocal tone was steady and your reflection showed a clear-headed perspective.',
  confidence: 82,
  disclaimer: 'AI estimate · Not a medical diagnosis',
  completedAt: '9:15 AM',
};

// ─── Mood Trend ────────────────────────────────────────────────────────────
// Future: GET /api/mood/trend?period=7d
export const mock7DayTideData = [
  { day: 'Mon', score: 62, state: 'Good' },
  { day: 'Tue', score: 75, state: 'Positive' },
  { day: 'Wed', score: 48, state: 'Neutral' },
  { day: 'Thu', score: 82, state: 'Positive' },
  { day: 'Fri', score: 68, state: 'Good' },
  { day: 'Sat', score: 88, state: 'Positive' },
  { day: 'Sun', score: 74, state: 'Good' },
];

// Future: GET /api/mood/trend?period=30d
export const mock30DayTideData = [
  { day: 'Sep 1',  score: 58, state: 'Neutral' },
  { day: 'Sep 5',  score: 70, state: 'Good' },
  { day: 'Sep 8',  score: 66, state: 'Good' },
  { day: 'Sep 11', score: 80, state: 'Positive' },
  { day: 'Sep 14', score: 54, state: 'Neutral' },
  { day: 'Sep 17', score: 75, state: 'Good' },
  { day: 'Sep 20', score: 82, state: 'Positive' },
  { day: 'Sep 23', score: 72, state: 'Good' },
  { day: 'Sep 26', score: 78, state: 'Positive' },
  { day: 'Today',  score: 74, state: 'Good' },
];

// ─── Rhythm ────────────────────────────────────────────────────────────────
// Future: GET /api/rhythm/week
export const mockRhythmDays = [
  { label: 'Mon', completed: true },
  { label: 'Tue', completed: true },
  { label: 'Wed', completed: true },
  { label: 'Thu', completed: false },
  { label: 'Fri', completed: true },
  { label: 'Sat', completed: true },
  { label: 'Sun', completed: true, isToday: true },
];

// ─── Gentle Nudge ──────────────────────────────────────────────────────────
// Future: GET /api/nudge/today  (or static copy for v1)
export const mockGentleNudge = {
  heading: 'Take a small pause today.',
  body: 'Even a minute of reflection can help you reconnect with how you\'re feeling right now.',
  actionLabel: 'Take a moment',
  actionPath: '/check-in',
};

// ─── Today's Reflection ────────────────────────────────────────────────────
// Future: GET /api/reflection/today
export const mockTodaysReflection = {
  observation:
    'A similar reflective tone has appeared across your recent entries — a sense of measured optimism.',
  actionText: 'View Mood Trends',
  actionPath: '/mood',
};

// ─── Recent Signals ────────────────────────────────────────────────────────
// Future: GET /api/signals/recent
export const mockRecentSignals = [
  {
    id: 'voice',
    type: 'VOICE',
    signal: 'Steady signal',
    confidence: 82,
    icon: 'mic',
    context: 'Calm acoustic pitch & measured energy',
  },
  {
    id: 'facial',
    type: 'FACIAL',
    signal: 'Neutral signal',
    confidence: 74,
    icon: 'scan',
    context: 'Relaxed facial expression detected',
  },
  {
    id: 'journal',
    type: 'JOURNAL',
    signal: 'Reflective signal',
    confidence: 89,
    icon: 'pen',
    context: 'Clear-headed morning reflection',
  },
];

// ─── Recent Activity ───────────────────────────────────────────────────────
// Future: GET /api/activity/recent
export const mockRecentActivity = [
  {
    id: 'act-1',
    timeLabel: 'Today, 9:15 AM',
    title: 'Daily Check-In',
    detail: 'Facial + Voice signal',
    icon: 'smile',
  },
  {
    id: 'act-2',
    timeLabel: 'Yesterday, 8:40 PM',
    title: 'Journal Entry',
    detail: 'Weekly planning reflection',
    icon: 'book',
  },
  {
    id: 'act-3',
    timeLabel: 'Mon, 9:00 AM',
    title: 'Daily Check-In',
    detail: 'Facial + Voice signal',
    icon: 'smile',
  },
];
