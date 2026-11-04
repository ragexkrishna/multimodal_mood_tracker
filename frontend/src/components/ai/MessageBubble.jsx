/**
 * MessageBubble.jsx
 * Renders a single chat message with the Calm Waters visual language.
 * - AI: left-aligned, wave icon, warm surface
 * - User: right-aligned, teal treatment
 */
import React from 'react';
import { Waves } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function renderText(text) {
  // Simple inline bold: **text**
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  );
}

export default function MessageBubble({ msg }) {
  const { user } = useAuth();
  const isAI = msg.role === 'ai';
  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const timeStr = msg.timestamp
    ? new Date(msg.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div
      className={`flex gap-3 items-end ${isAI ? '' : 'flex-row-reverse'}`}
      role="listitem"
    >
      {/* Avatar */}
      {isAI ? (
        <div
          className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center mb-5"
          style={{
            background: 'color-mix(in srgb, var(--secondary) 50%, transparent)',
            border: '1.5px solid color-mix(in srgb, var(--primary) 30%, transparent)',
          }}
          aria-hidden="true"
        >
          <Waves className="w-4 h-4" style={{ color: 'var(--primary-dark)' }} />
        </div>
      ) : (
        <div
          className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center mb-5"
          style={{ background: 'var(--primary-dark)' }}
          aria-hidden="true"
        >
          <span className="text-white text-xs font-semibold">{initials}</span>
        </div>
      )}

      {/* Bubble + timestamp */}
      <div className={`max-w-[78%] space-y-1 ${isAI ? '' : 'items-end flex flex-col'}`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
            isAI ? 'rounded-bl-sm' : 'rounded-br-sm'
          }`}
          style={
            isAI
              ? {
                  background: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  color: 'var(--foreground)',
                }
              : {
                  background: 'var(--primary-dark)',
                  color: '#fff',
                }
          }
        >
          {/* Typing indicator */}
          {msg.typing ? (
            <span
              className="flex items-center gap-1.5"
              role="status"
              aria-label="MindFul AI is responding"
            >
              <span
                className="w-2 h-2 rounded-full animate-bounce"
                style={{ background: 'var(--primary)', animationDelay: '0ms' }}
              />
              <span
                className="w-2 h-2 rounded-full animate-bounce"
                style={{ background: 'var(--primary)', animationDelay: '150ms' }}
              />
              <span
                className="w-2 h-2 rounded-full animate-bounce"
                style={{ background: 'var(--primary)', animationDelay: '300ms' }}
              />
            </span>
          ) : (
            msg.text.split('\n').map((line, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {renderText(line)}
              </React.Fragment>
            ))
          )}
        </div>
        {timeStr && (
          <span
            className="text-[10px] px-1"
            style={{ color: 'var(--muted-foreground)' }}
          >
            {timeStr}
          </span>
        )}
      </div>
    </div>
  );
}
