/**
 * SupportPage.jsx  —  /support
 *
 * "You don't have to handle everything alone."
 *
 * Real data sources:
 *   GET  /api/support        → curated platforms + crisis numbers (from therapist_finder.py)
 *   POST /api/support/nearby → OSM/Overpass nearby clinics (only after explicit user consent)
 *
 * No fabricated numbers. No invented providers. No diagnostic language.
 * Location is requested ONLY after explicit "Use My Location" button click.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LifeBuoy, MessageCircle, AlertCircle, RefreshCw, Info } from 'lucide-react';

import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

import useSupportData from '../components/support/useSupportData';
import ImmediateSupportCard from '../components/support/ImmediateSupportCard';
import SupportResourceCard from '../components/support/SupportResourceCard';
import NearbySupport from '../components/support/NearbySupport';

// ── Platform skeleton ─────────────────────────────────────────────────────────
function PlatformSkeleton() {
  return (
    <div
      className="rounded-2xl border p-5 animate-pulse"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="h-3 w-1/2 rounded-full mb-2" style={{ background: 'var(--border)' }} />
      <div className="h-2.5 w-1/3 rounded-full mb-4" style={{ background: 'var(--border)' }} />
      <div className="h-2 w-full rounded-full mb-1.5" style={{ background: 'var(--border)' }} />
      <div className="h-2 w-4/5 rounded-full mb-1.5" style={{ background: 'var(--border)' }} />
      <div className="h-2 w-3/5 rounded-full" style={{ background: 'var(--border)' }} />
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function SupportPage() {
  const navigate = useNavigate();
  const {
    platforms,
    crisis,
    loadingPlatforms,
    platformsError,
    loadPlatforms,
    locationState,
    nearbyResults,
    nearbyLoading,
    nearbyError,
    requestLocation,
    retryNearby,
  } = useSupportData();

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <PageHeader
        title="You don't have to handle everything alone."
        subtitle="MindFul can help you reflect, but sometimes talking to a real person is the most important next step."
        badge={<Badge variant="teal" icon={LifeBuoy}>Support Hub</Badge>}
      />

      {/* ── 1. Immediate Support ─────────────────────────────────────────── */}
      <ImmediateSupportCard crisis={crisis} />

      {/* ── 2. When extra support may help ───────────────────────────────── */}
      <div
        className="rounded-2xl border p-5 flex items-start gap-4"
        style={{
          background: 'color-mix(in srgb, var(--secondary) 8%, var(--surface))',
          borderColor: 'color-mix(in srgb, var(--secondary) 35%, transparent)',
        }}
      >
        <Info
          className="w-5 h-5 shrink-0 mt-0.5"
          style={{ color: 'var(--primary-dark)' }}
        />
        <div>
          <h2 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
            When extra support may help
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
            You may want to consider talking with a professional if difficult feelings are
            becoming hard to manage or are affecting your everyday life. This is a gentle
            suggestion, not a diagnosis — you know yourself best.
          </p>
        </div>
      </div>

      {/* ── 3. Online Support (curated platforms from backend) ───────────── */}
      <section aria-label="Online professional support">
        <h2 className="text-base font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
          Professional Support
        </h2>
        <p className="text-sm mb-5" style={{ color: 'var(--muted-foreground)' }}>
          Sometimes the right next step is talking with someone trained to help.
          These are verified platforms — we don't invent provider information.
        </p>

        {/* Loading */}
        {loadingPlatforms && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <PlatformSkeleton />
            <PlatformSkeleton />
            <PlatformSkeleton />
          </div>
        )}

        {/* Error */}
        {!loadingPlatforms && platformsError && (
          <div className="text-center py-8 space-y-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto"
              style={{ background: 'color-mix(in srgb, var(--coral) 12%, transparent)' }}
            >
              <AlertCircle className="w-5 h-5" style={{ color: 'var(--coral)' }} />
            </div>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
              We couldn't load support resources right now.
              <br />
              Please try again.
            </p>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={loadPlatforms}>
              Try Again
            </Button>
          </div>
        )}

        {/* Platforms grid */}
        {!loadingPlatforms && !platformsError && platforms.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {platforms.map((p) => (
              <SupportResourceCard key={p.name} platform={p} />
            ))}
          </div>
        )}
      </section>

      {/* ── 4. Nearby Support (location-gated) ───────────────────────────── */}
      <NearbySupport
        locationState={locationState}
        nearbyResults={nearbyResults}
        nearbyLoading={nearbyLoading}
        nearbyError={nearbyError}
        onRequestLocation={requestLocation}
        onRetry={retryNearby}
      />

      {/* ── 5. MindFul AI connection ─────────────────────────────────────── */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
          >
            <MessageCircle className="w-5 h-5" style={{ color: 'var(--primary-dark)' }} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--foreground)' }}>
              Need someone to talk to right now?
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              MindFul AI can give you a quiet space to reflect. This is supportive
              conversation — not professional care.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/ai')}
            className="shrink-0"
          >
            Talk to MindFul AI
          </Button>
        </div>
      </Card>

      {/* ── 6. Trusted person ────────────────────────────────────────────── */}
      <div
        className="rounded-2xl border p-5"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <h2 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
          Reach Someone You Trust
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
          If you're having a difficult moment, consider reaching out to someone
          you trust. Think of one person you could check in with today.
        </p>
      </div>

      {/* ── 7. Crisis reminder ───────────────────────────────────────────── */}
      <div
        className="rounded-2xl border p-5"
        style={{
          background: 'color-mix(in srgb, var(--coral) 5%, var(--surface))',
          borderColor: 'color-mix(in srgb, var(--coral) 20%, transparent)',
        }}
      >
        <h2 className="text-sm font-semibold mb-2" style={{ color: 'var(--foreground)' }}>
          If you're in immediate danger
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
          Please contact your local emergency service, go to the nearest emergency
          department, or reach out to someone you trust who can stay with you.
          {crisis?.emergency && (
            <>
              {' '}In India, you can dial{' '}
              <a
                href={`tel:${crisis.emergency}`}
                className="font-semibold"
                style={{ color: 'var(--primary-dark)' }}
              >
                {crisis.emergency}
              </a>{' '}
              for emergency services.
            </>
          )}
        </p>
      </div>

      {/* ── Footer disclaimer ─────────────────────────────────────────────── */}
      <p
        className="text-[11px] text-center pb-2"
        style={{ color: 'var(--muted-foreground)' }}
      >
        MindFul helps you understand your emotional patterns. It is not a replacement
        for professional medical care, therapy, or crisis intervention.
      </p>
    </div>
  );
}
