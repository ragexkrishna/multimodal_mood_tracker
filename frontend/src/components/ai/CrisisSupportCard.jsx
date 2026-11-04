/**
 * CrisisSupportCard.jsx
 * Shown when user input contains crisis/high-risk language.
 * Calm, non-alarming, non-diagnosing.
 * Links to /support for regional resources.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

export default function CrisisSupportCard({ onDismiss }) {
  const navigate = useNavigate();

  return (
    <div
      className="mx-4 my-3 rounded-2xl border p-4"
      role="alert"
      style={{
        background: 'color-mix(in srgb, var(--secondary) 15%, var(--surface))',
        borderColor: 'color-mix(in srgb, var(--primary) 35%, transparent)',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{
            background: 'color-mix(in srgb, var(--primary) 15%, transparent)',
          }}
        >
          <Heart className="w-4 h-4" style={{ color: 'var(--primary-dark)' }} />
        </div>

        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-semibold mb-1"
            style={{ color: 'var(--foreground)' }}
          >
            I hear you, and I want you to know you're not alone.
          </p>

          <p
            className="text-xs leading-relaxed mb-3"
            style={{ color: 'var(--muted-foreground)' }}
          >
            If you're in immediate danger or feel you may hurt yourself, please
            reach out to emergency services or a trusted person right away.
            You don't have to go through this alone.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/support')}
              className="text-xs px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors"
              style={{
                background: 'var(--primary-dark)',
                color: '#fff',
              }}
            >
              See Support Resources
            </button>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors"
                style={{
                  background: 'transparent',
                  color: 'var(--muted-foreground)',
                  border: '1px solid var(--border)',
                }}
              >
                Continue talking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
