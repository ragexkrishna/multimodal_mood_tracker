import React from 'react';

/**
 * CheckInProgress — Calm, non-stressful progress indicator.
 * Displays "Step X of 3" along with a subtle, thin progress line.
 */
export default function CheckInProgress({ currentStep, totalSteps = 3, stepTitle }) {
  // Map internal step numbers (1: Self, 2: Reflection, 3: Voice, 4: Facial) to user-facing 1..3
  // Step 1: Self Check-In
  // Step 2: Reflection
  // Step 3: Audio & Visual Check-In (Voice & Facial)
  let displayStep = 1;
  if (currentStep === 1) displayStep = 1;
  else if (currentStep === 2) displayStep = 2;
  else if (currentStep === 3 || currentStep === 4) displayStep = 3;
  else if (currentStep >= 5) displayStep = 3;

  const progressPercent = Math.min(100, Math.round((displayStep / totalSteps) * 100));

  return (
    <div className="w-full max-w-xl mx-auto mb-6">
      <div className="flex items-center justify-between text-xs font-medium text-[var(--muted-foreground)] mb-2">
        <span className="text-[var(--primary-dark)] font-semibold tracking-wide">
          Step {displayStep} of {totalSteps}
        </span>
        {stepTitle && <span className="text-[var(--foreground)]">{stepTitle}</span>}
      </div>
      <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--primary)] rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
