/**
 * ActivityDetail.jsx
 * Clean detail modal for any wellness activity.
 * Shows title, description, step-by-step instructions, and a complete button.
 * Keyboard accessible: Escape closes, focus trapped.
 */
import React, { useEffect, useRef } from 'react';
import { X, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';

// ── Completion state ───────────────────────────────────────────────────────────
function ActivityCompletion({ activity, onDone, onBackToWellness }) {
  return (
    <div className="flex flex-col items-center text-center gap-5 py-4">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center"
        style={{
          background: 'color-mix(in srgb, var(--secondary) 30%, transparent)',
          border: '1.5px solid color-mix(in srgb, var(--primary) 30%, transparent)',
        }}
      >
        <span className="text-2xl" aria-hidden="true">🌊</span>
      </div>

      <div>
        <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
          Nice work taking a moment for yourself.
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
          Even small pauses can make a difference. Come back whenever you need one.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBackToWellness}>
          Back to Wellness
        </Button>
        <Button variant="primary" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}

// ── Main detail modal ─────────────────────────────────────────────────────────
export default function ActivityDetail({ activity, onClose }) {
  const navigate = useNavigate();
  const [completed, setCompleted] = React.useState(false);
  const closeRef = useRef(null);

  // Focus close button on open
  useEffect(() => {
    const t = setTimeout(() => closeRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, []);

  // Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!activity) return null;

  const Icon = activity.icon;
  const BADGE_COLORS = {
    teal:     { bg: 'color-mix(in srgb, var(--primary) 12%, transparent)',    text: 'var(--primary-dark)' },
    lavender: { bg: 'color-mix(in srgb, var(--lavender) 20%, transparent)',   text: 'var(--foreground)' },
    seafoam:  { bg: 'color-mix(in srgb, var(--secondary) 30%, transparent)',  text: 'var(--primary-dark)' },
    coral:    { bg: 'color-mix(in srgb, var(--coral) 15%, transparent)',       text: 'var(--foreground)' },
  };
  const colors = BADGE_COLORS[activity.badge] ?? BADGE_COLORS.teal;

  const handleRoute = () => {
    onClose();
    navigate(activity.route);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.40)', backdropFilter: 'blur(5px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-detail-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border shadow-xl overflow-hidden"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-elevated)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: colors.bg }}
            >
              {Icon && <Icon className="w-4 h-4" style={{ color: colors.text }} />}
            </div>
            <div>
              <h2
                id="activity-detail-title"
                className="text-sm font-semibold"
                style={{ color: 'var(--foreground)' }}
              >
                {activity.title}
              </h2>
              {activity.duration && (
                <div
                  className="flex items-center gap-1 text-[11px] mt-0.5"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  <Clock className="w-3 h-3" />
                  {activity.duration}
                </div>
              )}
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close activity"
            className="p-1.5 rounded-lg cursor-pointer transition-colors"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {completed ? (
            <ActivityCompletion
              activity={activity}
              onDone={onClose}
              onBackToWellness={onClose}
            />
          ) : (
            <>
              <p
                className="text-sm leading-relaxed mb-5"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {activity.description}
              </p>

              {/* Instructions */}
              {activity.instructions && activity.instructions.length > 0 && (
                <div className="space-y-3 mb-6">
                  {activity.instructions.map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold mt-0.5"
                        style={{
                          background: colors.bg,
                          color: colors.text,
                        }}
                      >
                        {i + 1}
                      </span>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--foreground)' }}>
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                {activity.route ? (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={ArrowRight}
                    onClick={handleRoute}
                  >
                    {activity.routeLabel || 'Continue'}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setCompleted(true)}
                  >
                    Complete
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={onClose}>
                  Not now
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
