/**
 * NearbySupport.jsx
 * Location permission flow + nearby clinic results.
 * Location is NEVER requested automatically — only after explicit button click.
 *
 * States:
 *   idle       → show "Use My Location" prompt
 *   requesting → browser geolocation in-flight
 *   granted    → searching Overpass or showing results
 *   denied     → graceful message, page still works
 *   unavailable → browser doesn't support geolocation
 */
import React from 'react';
import { MapPin, RefreshCw, Navigation, ExternalLink } from 'lucide-react';
import Button from '../ui/Button';

// ── Skeleton loader ────────────────────────────────────────────────────────────
function NearbySkeletonCard() {
  return (
    <div
      className="p-4 rounded-xl border animate-pulse"
      style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
    >
      <div className="h-2.5 w-1/2 rounded-full mb-2" style={{ background: 'var(--border)' }} />
      <div className="h-2 w-3/4 rounded-full mb-1.5" style={{ background: 'var(--border)' }} />
      <div className="h-2 w-1/2 rounded-full" style={{ background: 'var(--border)' }} />
    </div>
  );
}

// ── Nearby result card ────────────────────────────────────────────────────────
function NearbyResultCard({ place }) {
  const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;

  return (
    <div
      className="p-4 rounded-xl border"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: 'var(--foreground)' }}>
            {place.name}
          </p>
          {place.specialty && (
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--primary-dark)' }}>
              {place.specialty}
            </p>
          )}
        </div>
        {/* Real computed distance from backend */}
        <span
          className="text-[11px] font-medium px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0"
          style={{
            borderColor: 'color-mix(in srgb, var(--primary) 25%, transparent)',
            color: 'var(--primary-dark)',
            background: 'color-mix(in srgb, var(--primary) 8%, transparent)',
          }}
        >
          {place.distance_km} km
        </span>
      </div>

      {place.address && place.address !== 'Address not listed' && (
        <p className="text-[11px] mb-3" style={{ color: 'var(--muted-foreground)' }}>
          {place.address}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {place.phone && (
          <a
            href={`tel:${place.phone}`}
            className="text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-colors"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--primary-dark)',
              background: 'var(--surface-elevated)',
              textDecoration: 'none',
            }}
          >
            Call
          </a>
        )}
        {place.website && (
          <a
            href={place.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-colors inline-flex items-center gap-1"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--primary-dark)',
              background: 'var(--surface-elevated)',
              textDecoration: 'none',
            }}
          >
            <ExternalLink className="w-2.5 h-2.5" />
            Website
          </a>
        )}
        <a
          href={gmapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-colors inline-flex items-center gap-1"
          style={{
            borderColor: 'var(--border)',
            color: 'var(--muted-foreground)',
            background: 'transparent',
            textDecoration: 'none',
          }}
        >
          <MapPin className="w-2.5 h-2.5" />
          Get Directions
        </a>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function NearbySupport({
  locationState,
  nearbyResults,
  nearbyLoading,
  nearbyError,
  onRequestLocation,
  onRetry,
}) {
  return (
    <section aria-label="Support near you">
      <h2 className="text-base font-semibold mb-1" style={{ color: 'var(--foreground)' }}>
        Support Near You
      </h2>
      <p className="text-sm mb-4" style={{ color: 'var(--muted-foreground)' }}>
        Find mental health clinics in your area using OpenStreetMap — free, no account needed.
      </p>

      {/* ── IDLE: permission not yet requested ────────────────────────────── */}
      {locationState === 'idle' && (
        <div
          className="rounded-2xl border p-6 flex flex-col items-center text-center gap-4"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ background: 'color-mix(in srgb, var(--secondary) 30%, transparent)' }}
          >
            <Navigation className="w-5 h-5" style={{ color: 'var(--primary-dark)' }} />
          </div>
          <div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--foreground)' }}>
              Find support near you
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              Allow location access to discover nearby mental health resources.
            </p>
          </div>
          <Button variant="secondary" size="sm" icon={Navigation} onClick={onRequestLocation}>
            Use My Location
          </Button>
        </div>
      )}

      {/* ── REQUESTING: waiting for browser dialog ────────────────────────── */}
      {locationState === 'requesting' && (
        <div
          className="rounded-2xl border p-6 text-center"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Waiting for location permission…
          </p>
        </div>
      )}

      {/* ── DENIED / UNAVAILABLE ─────────────────────────────────────────── */}
      {(locationState === 'denied' || locationState === 'unavailable') && (
        <div
          className="rounded-2xl border p-5"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--foreground)' }}>
            {locationState === 'unavailable'
              ? 'Location is not available on this device.'
              : 'Location access wasn\'t enabled.'}
          </p>
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            You can still explore the online support options below.
          </p>
        </div>
      )}

      {/* ── GRANTED: search in progress or results ────────────────────────── */}
      {locationState === 'granted' && (
        <>
          {/* Loading */}
          {nearbyLoading && (
            <div className="space-y-3">
              <p className="text-xs mb-3" style={{ color: 'var(--muted-foreground)' }}>
                Looking for nearby support…
              </p>
              <NearbySkeletonCard />
              <NearbySkeletonCard />
              <NearbySkeletonCard />
            </div>
          )}

          {/* Error */}
          {!nearbyLoading && nearbyError && (
            <div className="text-center py-6 space-y-3">
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                We couldn't find nearby support right now.
                <br />
                Please try again or explore the other support options below.
              </p>
              <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
                Try Again
              </Button>
            </div>
          )}

          {/* Empty results */}
          {!nearbyLoading && !nearbyError && nearbyResults?.length === 0 && (
            <div
              className="rounded-2xl border p-6 text-center"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <p className="text-sm font-medium mb-1" style={{ color: 'var(--foreground)' }}>
                Nothing nearby was found.
              </p>
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                OpenStreetMap data can be limited in some areas. Try the online
                support options below — they're available from anywhere.
              </p>
            </div>
          )}

          {/* Results */}
          {!nearbyLoading && !nearbyError && nearbyResults?.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs mb-3" style={{ color: 'var(--muted-foreground)' }}>
                {nearbyResults.length} resource{nearbyResults.length !== 1 ? 's' : ''} found nearby
                · Data from OpenStreetMap
              </p>
              {nearbyResults.map((place, i) => (
                <NearbyResultCard key={`${place.name}-${i}`} place={place} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
