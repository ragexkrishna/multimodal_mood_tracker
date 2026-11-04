import React from 'react';

/**
 * TideVisual — a calm, layered SVG tide/wave illustration.
 * Used as the decorative visual inside the CheckIn Hero card.
 * Not a literal ocean illustration — just organic, flowing curves.
 */
export default function TideVisual({ className = '' }) {
  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full ${className}`}
      aria-hidden="true"
    >
      {/* Background fill — lightest layer */}
      <path
        d="M0 140 C 40 120, 80 155, 120 138 C 160 121, 200 150, 240 134 C 280 118, 310 142, 320 136 L320 180 L0 180 Z"
        fill="var(--secondary)"
        opacity="0.18"
      />

      {/* Middle layer */}
      <path
        d="M0 155 C 50 140, 100 168, 155 150 C 210 132, 260 162, 320 148 L320 180 L0 180 Z"
        fill="var(--secondary)"
        opacity="0.28"
      />

      {/* Foreground layer — strongest */}
      <path
        d="M0 165 C 60 152, 120 172, 180 162 C 240 152, 290 170, 320 163 L320 180 L0 180 Z"
        fill="var(--primary)"
        opacity="0.22"
      />

      {/* Stroke line 1 — top wave */}
      <path
        d="M0 118 C 40 102, 80 132, 130 115 C 180 98, 220 128, 270 110 C 295 101, 310 115, 320 112"
        stroke="var(--primary)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />

      {/* Stroke line 2 — second wave */}
      <path
        d="M0 132 C 55 118, 110 145, 165 130 C 220 115, 270 140, 320 128"
        stroke="var(--secondary)"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />

      {/* Stroke line 3 — subtle ripple */}
      <path
        d="M0 145 C 70 135, 140 155, 210 143 C 260 135, 295 148, 320 144"
        stroke="var(--primary)"
        strokeWidth="0.8"
        strokeLinecap="round"
        fill="none"
        opacity="0.3"
      />

      {/* Tiny floating circles — like bubbles / tide marks */}
      <circle cx="60" cy="110" r="2.5" fill="var(--secondary)" opacity="0.5" />
      <circle cx="180" cy="100" r="1.8" fill="var(--primary)" opacity="0.35" />
      <circle cx="260" cy="108" r="2" fill="var(--secondary)" opacity="0.4" />
      <circle cx="130" cy="120" r="1.5" fill="var(--primary)" opacity="0.3" />
    </svg>
  );
}

/**
 * WaveGraphic — slim inline wave divider, kept for backwards compatibility
 * with other components that use it.
 */
export function WaveGraphic({ className = '', color = 'currentColor', height = 24 }) {
  return (
    <svg
      viewBox="0 0 400 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full max-w-full overflow-hidden ${className}`}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      <path
        d="M0 20 C 50 10, 100 30, 150 20 C 200 10, 250 30, 300 20 C 350 10, 380 25, 400 20"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      <path
        d="M0 28 C 60 22, 120 34, 180 26 C 240 18, 300 32, 360 25 C 380 22, 395 26, 400 27"
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
        opacity="0.3"
      />
    </svg>
  );
}
