/**
 * AIPage.jsx  —  /ai
 *
 * "A calm space to talk, reflect, or simply be heard."
 *
 * Architecture:
 *   React → sendChatMessage() → POST /api/ai/chat → chatbot.py → response
 *
 * - Uses real Gemini 2.5 Flash via chatbot.py (with keyword fallback if no API key)
 * - Crisis keywords detected on frontend → shows CrisisSupportCard
 * - Conversation stored only in React state (session memory, not localStorage)
 * - No mock responses. No fake delays. Real network calls only.
 */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RefreshCw, Send, ChevronDown, Loader2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { sendChatMessage } from '../services/api';

import MessageBubble from '../components/ai/MessageBubble';
import ConversationWelcome from '../components/ai/ConversationWelcome';
import CrisisSupportCard from '../components/ai/CrisisSupportCard';
import NewConversationDialog from '../components/ai/NewConversationDialog';

// ── Crisis keyword detection ──────────────────────────────────────────────────
// Mirror of CRISIS_KEYWORDS from alerts.py — detection is supplementary to
// backend safety logic. We show the support card but never diagnose.
const CRISIS_KEYWORDS = [
  'hopeless', 'worthless', "can't go on", 'give up', 'end it',
  'no point', 'no reason to live', 'hate myself', 'hate my life',
  'want to die', 'suicide', 'self harm', 'hurt myself',
];

function detectsCrisis(text) {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

// ── Message factory helpers ───────────────────────────────────────────────────
function makeUserMsg(text) {
  return { id: `u-${Date.now()}`, role: 'user', text, timestamp: new Date() };
}
function makeTypingMsg() {
  return { id: 'ai-typing', role: 'ai', text: '', typing: true, timestamp: new Date() };
}
function makeAIMsg(text) {
  return { id: `ai-${Date.now()}`, role: 'ai', text, timestamp: new Date() };
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function AIPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [showCrisis, setShowCrisis] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [showNewConvDialog, setShowNewConvDialog] = useState(false);

  const bottomRef = useRef(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const liveRegionRef = useRef(null);

  const isWelcome = messages.length === 0;
  const userMessageCount = messages.filter((m) => m.role === 'user').length;

  // ── Scroll helpers ────────────────────────────────────────────────────────
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 100);
  }, []);

  // ── Send a message ────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || isSending) return;

    setInput('');
    setAiError(null);

    // Detect crisis in user's message
    if (detectsCrisis(text)) {
      setShowCrisis(true);
    }

    // Append user msg + typing indicator
    const userMsg = makeUserMsg(text);
    const typingMsg = makeTypingMsg();
    setMessages((prev) => [...prev, userMsg, typingMsg]);
    setIsSending(true);

    try {
      // Build context for the backend (last 8 AI/user messages to avoid bloat)
      const contextMsgs = messages
        .filter((m) => !m.typing)
        .slice(-8)
        .map((m) => ({
          role: m.role === 'ai' ? 'assistant' : 'user',
          content: m.text,
        }));

      const data = await sendChatMessage(contextMsgs, text);
      const responseText = data?.response?.trim() || "I'm here with you. Would you like to share more?";

      const aiMsg = makeAIMsg(responseText);
      setMessages((prev) => prev.filter((m) => m.id !== 'ai-typing').concat(aiMsg));

      // Announce to screen reader
      if (liveRegionRef.current) {
        liveRegionRef.current.textContent = 'MindFul AI responded.';
        setTimeout(() => {
          if (liveRegionRef.current) liveRegionRef.current.textContent = '';
        }, 2000);
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== 'ai-typing'));
      setAiError({ failedText: text });
    } finally {
      setIsSending(false);
    }
  }, [input, isSending, messages]);

  // Retry after error
  const retryMessage = useCallback(() => {
    if (!aiError) return;
    const text = aiError.failedText;
    setAiError(null);
    sendMessage(text);
  }, [aiError, sendMessage]);

  // ── Key handler ───────────────────────────────────────────────────────────
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  // ── Textarea auto-resize ──────────────────────────────────────────────────
  const handleInputChange = useCallback((e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
  }, []);

  // ── New conversation ──────────────────────────────────────────────────────
  const confirmNewConversation = useCallback(() => {
    setMessages([]);
    setInput('');
    setAiError(null);
    setShowCrisis(false);
    setShowNewConvDialog(false);
    inputRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 104px)' }}>
      {/* Screen reader live region */}
      <div
        ref={liveRegionRef}
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />

      {/* Page Header */}
      <PageHeader
        title="MindFul AI"
        subtitle="A calm space to talk, reflect, or simply be heard."
        badge={<Badge variant="lavender">Wellness Companion</Badge>}
        action={
          !isWelcome && (
            <Button
              variant="ghost"
              size="sm"
              icon={RefreshCw}
              onClick={() => setShowNewConvDialog(true)}
              aria-label="Start a new conversation"
            >
              New Conversation
            </Button>
          )
        }
      />

      {/* Chat Card */}
      <Card
        className="flex-1 flex flex-col overflow-hidden p-0 mt-2"
        style={{ minHeight: 0 }}
      >
        {/* Session bar */}
        <div
          className="px-5 py-2.5 border-b flex items-center justify-between shrink-0"
          style={{
            borderColor: 'var(--border)',
            background: 'var(--surface-elevated)',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: 'var(--primary)' }}
            />
            <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              Private · session only
            </span>
          </div>
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {userMessageCount === 0
              ? 'Start by typing below'
              : `${userMessageCount} message${userMessageCount !== 1 ? 's' : ''} in this session`}
          </span>
        </div>

        {/* Messages / Welcome */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto"
          style={{ minHeight: 0 }}
          role="list"
          aria-label="Conversation messages"
        >
          {isWelcome ? (
            <ConversationWelcome onSuggest={sendMessage} />
          ) : (
            <div className="p-5 space-y-4">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}

              {/* Crisis card (shown below messages when triggered) */}
              {showCrisis && !isWelcome && (
                <CrisisSupportCard onDismiss={() => setShowCrisis(false)} />
              )}

              {/* Error state */}
              {aiError && (
                <div
                  className="flex flex-col items-center py-6 gap-3"
                  role="alert"
                >
                  <p
                    className="text-sm text-center"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    I couldn't respond just now.
                    <br />
                    Please try again in a moment.
                  </p>
                  <Button variant="secondary" size="sm" onClick={retryMessage}>
                    Try Again
                  </Button>
                </div>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Scroll-to-bottom FAB */}
        {showScrollBtn && (
          <button
            type="button"
            onClick={() => scrollToBottom()}
            aria-label="Scroll to latest message"
            className="absolute bottom-24 right-6 w-8 h-8 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-all"
            style={{
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--muted-foreground)',
            }}
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        )}

        {/* Message composer */}
        <div
          className="px-4 py-3 border-t flex items-end gap-3 shrink-0"
          style={{
            borderColor: 'var(--border)',
            background: 'var(--surface)',
          }}
        >
          <label htmlFor="ai-message-input" className="sr-only">
            Message to MindFul AI
          </label>
          <textarea
            id="ai-message-input"
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Tell MindFul what's on your mind…"
            rows={1}
            aria-label="Tell MindFul what's on your mind"
            disabled={isSending}
            className="flex-1 bg-transparent border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition-colors resize-none overflow-hidden leading-relaxed"
            style={{
              minHeight: 42,
              maxHeight: 100,
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
              caretColor: 'var(--primary-dark)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--primary-dark)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
          />

          <button
            type="button"
            onClick={() => sendMessage()}
            disabled={!input.trim() || isSending}
            aria-label="Send message"
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 shadow-sm"
            style={{ background: 'var(--primary-dark)', color: '#fff' }}
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Disclaimer footer */}
        <div
          className="px-5 pb-3 text-center text-[11px]"
          style={{ color: 'var(--muted-foreground)' }}
        >
          MindFul AI offers supportive conversation, not medical diagnosis or treatment.
        </div>
      </Card>

      {/* New Conversation confirmation dialog */}
      <NewConversationDialog
        isOpen={showNewConvDialog}
        onConfirm={confirmNewConversation}
        onCancel={() => setShowNewConvDialog(false)}
      />
    </div>
  );
}
