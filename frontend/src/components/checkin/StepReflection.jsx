import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { ArrowRight, BookOpen } from 'lucide-react';

export default function StepReflection({
  reflectionText,
  onChangeText,
  onContinue,
  onSkip,
}) {
  const charCount = reflectionText.length;
  const wordCount = reflectionText.trim() ? reflectionText.trim().split(/\s+/).length : 0;

  return (
    <Card className="max-w-xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-4 h-4 text-[var(--primary-dark)]" />
          <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
            Want to tell me a little more?
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
          You can write as much or as little as you'd like.
        </p>
      </div>

      <div className="relative">
        <textarea
          value={reflectionText}
          onChange={(e) => onChangeText(e.target.value)}
          rows={6}
          placeholder="What's on your mind?"
          aria-label="Reflection text input"
          className="w-full bg-[var(--surface-elevated)] border border-[var(--border)] rounded-xl p-4 text-sm sm:text-base text-[var(--foreground)] leading-relaxed placeholder-[var(--muted-foreground)]/70 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none shadow-inner"
        />
        <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mt-2 px-1">
          <span>
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
          <span>{charCount} characters</span>
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onSkip}>
          Skip for now
        </Button>
        <Button variant="primary" icon={ArrowRight} onClick={onContinue}>
          Continue
        </Button>
      </div>
    </Card>
  );
}
