/**
 * SettingsPage.jsx  —  /settings
 *
 * "Make MindFul work the way you want."
 *
 * Sections:
 *  1. Profile         — read-only name/email from AuthContext (no backend edit support yet)
 *  2. Appearance      — Light / Dark / System via existing ThemeContext
 *  3. Privacy Center  — accurate plain-language data descriptions + Privacy Modal
 *  4. Gentle Nudges   — enable/disable toggle persisted in localStorage
 *  5. Your Data       — "Delete Journal" (per-entry via real DELETE /api/journal/{id})
 *  6. Account         — logout via existing AuthContext + redirect to /login
 *  7. About MindFul   — product description, hackathon edition note
 *
 * IMPORTANT:
 * - No fake save operations
 * - No unsupported privacy claims
 * - No passwords in the UI
 * - No fake data download
 */
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Sun, Moon, Monitor, Shield, Bell,
  Database, LogOut, Info, ChevronRight,
  Mic, Camera, BookOpen, MessageCircle, BarChart2,
  Trash2, X,
} from 'lucide-react';

import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SettingsSection from '../components/settings/SettingsSection';
import SettingsToggle from '../components/settings/SettingsToggle';
import PrivacyModal from '../components/settings/PrivacyModal';
import DeleteJournalDialog from '../components/settings/DeleteJournalDialog';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getJournals, deleteJournal } from '../services/api';

// ── Local preference key ──────────────────────────────────────────────────────
const NUDGE_KEY = 'mindful_gentle_nudges';

function loadNudge() {
  try { return localStorage.getItem(NUDGE_KEY) !== 'false'; }
  catch { return true; }
}

// ── Theme option button ───────────────────────────────────────────────────────
function ThemeOption({ value, label, icon: Icon, active, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      aria-pressed={active}
      className="flex-1 flex flex-col items-center gap-2 p-3.5 rounded-xl border text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] focus-visible:ring-offset-2"
      style={
        active
          ? {
              background: 'color-mix(in srgb, var(--primary) 12%, var(--surface))',
              borderColor: 'var(--primary-dark)',
              color: 'var(--primary-dark)',
            }
          : {
              background: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--muted-foreground)',
            }
      }
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );
}

// ── Privacy data row ──────────────────────────────────────────────────────────
function PrivacyRow({ icon: Icon, label, description, accentColor }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b last:border-b-0" style={{ borderColor: 'var(--border)' }}>
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: `color-mix(in srgb, ${accentColor} 15%, transparent)` }}
      >
        <Icon className="w-4 h-4" style={{ color: accentColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
          {label}
        </p>
        <p className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
          {description}
        </p>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  // Gentle nudges toggle — localStorage only (no push notification backend)
  const [nudgesEnabled, setNudgesEnabled] = useState(loadNudge);
  const handleNudgeToggle = useCallback((val) => {
    setNudgesEnabled(val);
    try { localStorage.setItem(NUDGE_KEY, String(val)); } catch {}
  }, []);

  // Privacy modal
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Delete journal dialog + state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState('idle');
  // 'idle' | 'deleting' | 'done' | 'error'
  const [deletedCount, setDeletedCount] = useState(0);

  const handleDeleteJournal = useCallback(async () => {
    setDeleteStatus('deleting');
    try {
      // Load all journal entry IDs for this user, then delete each
      const journals = await getJournals();
      const entries = journals?.entries ?? journals ?? [];
      let count = 0;
      for (const entry of entries) {
        const id = entry.id ?? entry.entry_id;
        if (id != null) {
          await deleteJournal(id);
          count++;
        }
      }
      setDeletedCount(count);
      setDeleteStatus('done');
    } catch {
      setDeleteStatus('error');
    } finally {
      setDeleteDialogOpen(false);
    }
  }, []);

  const clearDeleteStatus = useCallback(() => {
    setDeleteStatus('idle');
    setDeletedCount(0);
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  // Initials for avatar
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : (user?.email?.[0] ?? '?').toUpperCase();

  return (
    <>
      <PrivacyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <DeleteJournalDialog
        isOpen={deleteDialogOpen}
        onConfirm={handleDeleteJournal}
        onCancel={() => setDeleteDialogOpen(false)}
        isDeleting={deleteStatus === 'deleting'}
      />

      <div className="space-y-6 max-w-2xl mx-auto pb-16">
        <PageHeader
          title="Settings"
          subtitle="Make MindFul work the way you want."
          badge={<Badge variant="teal">Preferences</Badge>}
        />

        {/* ── 1. Profile ──────────────────────────────────────────────────── */}
        <SettingsSection title="Profile" icon={User}>
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
              style={{
                background: 'color-mix(in srgb, var(--primary) 20%, transparent)',
                color: 'var(--primary-dark)',
              }}
            >
              {initials}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                {user?.name ?? 'You'}
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                {user?.email ?? ''}
              </p>
            </div>
          </div>
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            Profile editing will be available in a future update. Your name and email
            are displayed as registered.
          </p>
        </SettingsSection>

        {/* ── 2. Appearance ────────────────────────────────────────────────── */}
        <SettingsSection title="Appearance" icon={Sun}>
          <p className="text-xs mb-4 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
            Choose your visual theme. System mode automatically matches your device.
          </p>
          <div className="flex gap-3">
            <ThemeOption value="light" label="Light" icon={Sun} active={theme === 'light'} onClick={setTheme} />
            <ThemeOption value="dark"  label="Dark"  icon={Moon} active={theme === 'dark'}  onClick={setTheme} />
            <ThemeOption value="system" label="System" icon={Monitor} active={theme === 'system'} onClick={setTheme} />
          </div>
        </SettingsSection>

        {/* ── 3. Privacy Center ───────────────────────────────────────────── */}
        <SettingsSection
          title="Privacy Center"
          subtitle="You're in control of what you choose to share with MindFul."
          icon={Shield}
        >
          <div className="space-y-0 mb-4">
            <PrivacyRow
              icon={Mic}
              label="Voice Analysis"
              description="Voice analysis uses your recording during a check-in to estimate an emotional signal. Voice input is always optional."
              accentColor="var(--primary)"
            />
            <PrivacyRow
              icon={Camera}
              label="Camera Analysis"
              description="Facial analysis uses a single captured camera frame during a check-in. Camera input is always optional."
              accentColor="var(--primary)"
            />
            <PrivacyRow
              icon={BookOpen}
              label="Your Journal"
              description="Your journal entries are private and associated with your account. MindFul does not automatically share them with support providers or AI features."
              accentColor="var(--lavender)"
            />
            <PrivacyRow
              icon={BarChart2}
              label="Mood Data"
              description="Check-in results are stored with your account to power the My Mood page. Mood data is not shared with external services."
              accentColor="var(--secondary)"
            />
            <PrivacyRow
              icon={MessageCircle}
              label="AI Conversations"
              description="Messages you send to MindFul AI are processed to generate a response. Conversation history is session-only and not permanently stored."
              accentColor="var(--coral)"
            />
          </div>

          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="flex items-center gap-2 text-sm font-medium cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)] rounded"
            style={{ color: 'var(--primary-dark)' }}
          >
            <Info className="w-4 h-4" />
            Learn more about your privacy
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </SettingsSection>

        {/* ── 4. Gentle Nudges ─────────────────────────────────────────────── */}
        <SettingsSection
          title="Gentle Nudges"
          subtitle="Optional reminders to check in with yourself."
          icon={Bell}
        >
          <SettingsToggle
            id="nudges-toggle"
            label="Enable gentle nudges"
            description="Occasional in-app reminders to pause and check in. No push notifications are sent."
            checked={nudgesEnabled}
            onChange={handleNudgeToggle}
          />
          {!nudgesEnabled && (
            <p className="text-xs mt-3" style={{ color: 'var(--muted-foreground)' }}>
              Nudges are off. You can turn them back on at any time.
            </p>
          )}
        </SettingsSection>

        {/* ── 5. Your Data ─────────────────────────────────────────────────── */}
        <SettingsSection
          title="Your Data"
          subtitle="Manage the data associated with your account."
          icon={Database}
        >
          {/* Delete journal status feedback */}
          {deleteStatus === 'done' && (
            <div
              className="flex items-center justify-between gap-3 mb-4 p-3 rounded-xl border text-sm"
              style={{
                background: 'color-mix(in srgb, var(--secondary) 15%, transparent)',
                borderColor: 'color-mix(in srgb, var(--secondary) 40%, transparent)',
                color: 'var(--primary-dark)',
              }}
            >
              <span>
                {deletedCount > 0
                  ? `${deletedCount} journal entr${deletedCount === 1 ? 'y' : 'ies'} deleted.`
                  : 'No journal entries to delete.'}
              </span>
              <button type="button" onClick={clearDeleteStatus} aria-label="Dismiss" className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {deleteStatus === 'error' && (
            <div
              className="flex items-center justify-between gap-3 mb-4 p-3 rounded-xl border text-sm"
              style={{
                background: 'color-mix(in srgb, var(--coral) 10%, transparent)',
                borderColor: 'color-mix(in srgb, var(--coral) 30%, transparent)',
                color: 'var(--foreground)',
              }}
            >
              <span>Something went wrong. Please try again.</span>
              <button type="button" onClick={clearDeleteStatus} aria-label="Dismiss" className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-3">
            {/* Download — not yet implemented */}
            <div
              className="flex items-center justify-between py-3 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                  Download My Data
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  Coming soon.
                </p>
              </div>
              <span
                className="text-xs px-2.5 py-1 rounded-full border font-medium"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--muted-foreground)',
                  background: 'var(--surface-elevated)',
                }}
              >
                Soon
              </span>
            </div>

            {/* Delete journal */}
            <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                  Delete My Journal
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  Permanently delete all your journal entries. Cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-[var(--coral)]"
                style={{
                  borderColor: 'color-mix(in srgb, var(--coral) 40%, transparent)',
                  color: 'var(--coral)',
                  background: 'color-mix(in srgb, var(--coral) 6%, transparent)',
                }}
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            </div>

            {/* Clear local preferences */}
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                  Clear Local Preferences
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  Resets theme and nudge settings stored in this browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem('mindful-theme');
                    localStorage.removeItem(NUDGE_KEY);
                    setNudgesEnabled(true);
                    setTheme('system');
                  } catch {}
                }}
                className="text-xs px-3 py-1.5 rounded-lg border cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--muted-foreground)',
                  background: 'var(--surface-elevated)',
                }}
              >
                Clear
              </button>
            </div>
          </div>
        </SettingsSection>

        {/* ── 6. Account ───────────────────────────────────────────────────── */}
        <SettingsSection title="Account" icon={LogOut}>
          <div className="flex items-center justify-between gap-4 py-2 mb-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--muted-foreground)' }}>Signed in as</p>
              <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--foreground)' }}>
                {user?.name ?? 'You'}
              </p>
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                {user?.email ?? ''}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            icon={LogOut}
            onClick={handleLogout}
            className="text-sm"
          >
            Log Out
          </Button>
        </SettingsSection>

        {/* ── 7. About MindFul ─────────────────────────────────────────────── */}
        <SettingsSection title="About MindFul" icon={Info}>
          <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--muted-foreground)' }}>
            An AI-powered emotional wellness companion designed to help you reflect,
            understand your patterns, and take small moments for yourself.
          </p>
          <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
            MindFul is not a medical diagnostic or treatment service.
          </p>
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--muted-foreground)',
              background: 'var(--surface-elevated)',
            }}
          >
            MindFul · Hackathon Edition
          </div>
        </SettingsSection>
      </div>
    </>
  );
}
