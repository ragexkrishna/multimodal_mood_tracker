/**
 * useSupportData.js
 * Loads curated platforms + crisis numbers from GET /api/support.
 * Manages geolocation flow and nearby search via POST /api/support/nearby.
 * All API calls go through api.js — no raw fetch in components.
 */
import { useState, useEffect, useCallback } from 'react';
import { getSupportResources, getNearbySupport } from '../../services/api';

export default function useSupportData() {
  // ── Curated platforms + crisis numbers ─────────────────────────────────────
  const [platforms, setPlatforms] = useState([]);
  const [crisis, setCrisis] = useState(null);
  const [loadingPlatforms, setLoadingPlatforms] = useState(true);
  const [platformsError, setPlatformsError] = useState(null);

  const loadPlatforms = useCallback(async () => {
    setLoadingPlatforms(true);
    setPlatformsError(null);
    try {
      const data = await getSupportResources();
      setPlatforms(data?.platforms ?? []);
      setCrisis(data?.crisis ?? null);
    } catch {
      setPlatformsError('We couldn\'t load support resources right now.');
    } finally {
      setLoadingPlatforms(false);
    }
  }, []);

  useEffect(() => { loadPlatforms(); }, [loadPlatforms]);

  // ── Geolocation state ──────────────────────────────────────────────────────
  const [locationState, setLocationState] = useState('idle');
  // 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable'
  const [userCoords, setUserCoords] = useState(null);

  // ── Nearby search state ────────────────────────────────────────────────────
  const [nearbyResults, setNearbyResults] = useState(null); // null = not searched yet
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState(null);

  // ── Request geolocation (only on explicit user action) ────────────────────
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationState('unavailable');
      return;
    }
    setLocationState('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setLocationState('granted');
        // Automatically start nearby search once we have coordinates
        searchNearby(coords);
      },
      () => {
        setLocationState('denied');
      },
      { timeout: 12000, maximumAge: 300_000 }
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Search nearby ──────────────────────────────────────────────────────────
  const searchNearby = useCallback(async (coords) => {
    const c = coords ?? userCoords;
    if (!c) return;
    setNearbyLoading(true);
    setNearbyError(null);
    try {
      const data = await getNearbySupport(c.lat, c.lng, 10);
      setNearbyResults(data?.results ?? []);
    } catch {
      setNearbyError('We couldn\'t find nearby support right now.');
      setNearbyResults(null);
    } finally {
      setNearbyLoading(false);
    }
  }, [userCoords]);

  const retryNearby = useCallback(() => {
    if (userCoords) searchNearby(userCoords);
    else requestLocation();
  }, [userCoords, searchNearby, requestLocation]);

  return {
    // Platforms
    platforms,
    crisis,
    loadingPlatforms,
    platformsError,
    loadPlatforms,

    // Geolocation
    locationState,
    userCoords,
    requestLocation,

    // Nearby
    nearbyResults,
    nearbyLoading,
    nearbyError,
    searchNearby,
    retryNearby,
  };
}
