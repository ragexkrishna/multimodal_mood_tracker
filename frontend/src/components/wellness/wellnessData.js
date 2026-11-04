/**
 * wellnessData.js
 * Static activity definitions for the Wellness Center.
 * Categories: Calm | Reflect | Reset | Connect
 * Each activity has instructions for the detail modal.
 */
import { Wind, Clock, BookOpen, Compass, Zap, Activity, MessageCircle, LifeBuoy } from 'lucide-react';

export const CATEGORIES = [
  { id: 'all',     label: 'All' },
  { id: 'calm',    label: 'Calm' },
  { id: 'reflect', label: 'Reflect' },
  { id: 'reset',   label: 'Reset' },
  { id: 'connect', label: 'Connect' },
];

export const ACTIVITIES = [
  // ── CALM ──────────────────────────────────────────────────────────────────
  {
    id: 'one-min-breathing',
    title: 'One-Minute Breathing',
    category: 'calm',
    description: 'Slow down and follow a gentle breathing rhythm.',
    duration: '1 min',
    icon: Wind,
    badge: 'teal',
    instructions: [
      'Find a comfortable position, sitting or lying down.',
      'Close your eyes or soften your gaze.',
      'Breathe in slowly through your nose for 4 counts.',
      'Hold gently for 2 counts.',
      'Breathe out slowly through your mouth for 6 counts.',
      'Repeat as many times as feels good.',
    ],
    isBreathing: true, // opens the full breathing exercise
  },
  {
    id: 'five-min-pause',
    title: 'Five-Minute Pause',
    category: 'calm',
    description: 'Step away for a few minutes and give yourself some quiet.',
    duration: '5 min',
    icon: Clock,
    badge: 'teal',
    instructions: [
      'Set a timer for 5 minutes.',
      'Find a quiet spot — outside or away from your screen.',
      "Don't try to solve anything. Just be where you are.",
      'Notice how your body feels without any expectation.',
      'When the timer ends, take one slow breath before returning.',
    ],
  },

  // ── REFLECT ────────────────────────────────────────────────────────────────
  {
    id: 'check-in-self',
    title: 'Check In With Yourself',
    category: 'reflect',
    description: 'Name what you\'re feeling without judging it.',
    duration: '3 min',
    icon: Compass,
    badge: 'lavender',
    route: '/check-in',
    routeLabel: 'Start Check-In',
    instructions: [
      'Pause and ask yourself: "How am I feeling right now?"',
      'Try to name the feeling without judging it.',
      'Notice where you feel it in your body.',
      'You can use the Check-In tool to record it, or just sit with it.',
    ],
  },
  {
    id: 'three-things',
    title: 'Three Things',
    category: 'reflect',
    description: 'Write down three things that are on your mind.',
    duration: '5 min',
    icon: BookOpen,
    badge: 'lavender',
    route: '/journal',
    routeLabel: 'Open Journal',
    instructions: [
      'Open your journal or grab any piece of paper.',
      'Write down three things currently on your mind — anything at all.',
      "Don't edit yourself. There's no wrong answer.",
      'Notice if any of them feel lighter once written down.',
    ],
  },

  // ── RESET ─────────────────────────────────────────────────────────────────
  {
    id: 'grounding-moment',
    title: 'Grounding Moment',
    category: 'reset',
    description: 'Notice what you can see, hear, and feel around you.',
    duration: '3 min',
    icon: Activity,
    badge: 'seafoam',
    instructions: [
      'Name 5 things you can see right now.',
      'Notice 4 things you can physically touch or feel.',
      'Listen for 3 sounds around you.',
      'Notice 2 things you can smell (or imagine).',
      'Name 1 thing you appreciate in this moment.',
    ],
  },
  {
    id: 'gentle-stretch',
    title: 'Gentle Stretch',
    category: 'reset',
    description: 'Take a short movement break and reconnect with your body.',
    duration: '3 min',
    icon: Zap,
    badge: 'seafoam',
    instructions: [
      'Stand up or find a comfortable seated position.',
      'Roll your shoulders slowly backward three times.',
      'Tilt your head gently to each side, holding for a breath.',
      'Clasp your hands and stretch your arms overhead.',
      'Take a slow breath in, and breathe out as you release.',
    ],
  },

  // ── CONNECT ───────────────────────────────────────────────────────────────
  {
    id: 'talk-it-out',
    title: 'Talk It Out',
    category: 'connect',
    description: 'Sometimes putting feelings into words can help.',
    duration: 'Any',
    icon: MessageCircle,
    badge: 'coral',
    route: '/ai',
    routeLabel: 'Open MindFul AI',
    instructions: [
      'Open MindFul AI and share whatever is on your mind.',
      'You don\'t need to have the right words — just start.',
      "There's no judgment here. Say what you actually feel.",
    ],
  },
  {
    id: 'reach-out',
    title: 'Reach Out',
    category: 'connect',
    description: 'Consider checking in with someone you trust.',
    duration: 'Any',
    icon: LifeBuoy,
    badge: 'coral',
    route: '/support',
    routeLabel: 'See Support Resources',
    instructions: [
      "Think of one person in your life you trust.",
      "Send them a message — it can be as simple as 'Hey, how are you?'",
      "If you need more support, visit our resources page for professional help.",
    ],
  },
];

export const BREATHING_PHASES = [
  { label: 'Inhale',  duration: 4, colorVar: 'var(--primary)' },
  { label: 'Hold',    duration: 2, colorVar: 'var(--lavender)' },
  { label: 'Exhale',  duration: 6, colorVar: 'var(--secondary)' },
];

// Total session: ~3 cycles of 12s = ~36s. Use 4 cycles for ~48s ≈ 1 min.
export const BREATHING_TOTAL_CYCLES = 4;
