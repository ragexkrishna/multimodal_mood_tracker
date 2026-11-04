import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import WaveGraphic from '../ui/WaveGraphic';
import { Waves } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col lg:flex-row font-sans transition-colors duration-200">
      {/* LEFT SIDE: Brand & Tide Area */}
      <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--surface-elevated)]/40 relative overflow-hidden">
        {/* Top Brand Link */}
        <NavLink to="/" className="flex items-center gap-2.5 w-fit group z-10">
          <div className="p-2 bg-[var(--secondary)]/40 text-[var(--primary)] rounded-lg border border-[var(--primary)]/30">
            <Waves className="w-5 h-5" />
          </div>
          <span className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
            MindFul
          </span>
        </NavLink>

        {/* Center Tagline & ONE Wave Motif */}
        <div className="my-12 lg:my-auto max-w-md space-y-6 z-10">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--foreground)] leading-[1.2]">
            Your mind has tides.
            <span className="block text-[var(--primary)]">MindFul helps you understand them.</span>
          </h1>

          <div className="py-2 opacity-75">
            <WaveGraphic color="var(--primary)" height={40} />
          </div>

          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
            A quiet, non-judgmental space to reflect, track emotional patterns, and find your calm.
          </p>
        </div>

        {/* Bottom Footer */}
        <div className="text-xs text-[var(--muted-foreground)] z-10">
          Your emotional wellness, at your own pace.
        </div>
      </div>

      {/* RIGHT SIDE: Authentication Form Container */}
      <div className="flex-1 p-6 sm:p-12 flex items-center justify-center relative">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
