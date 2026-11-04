"""
api/routes/support.py
GET  /api/support         — Returns curated therapist/support platform data.
POST /api/support/nearby  — Search nearby mental health resources via OSM.

Reuses CURATED_PLATFORMS, geocode_city, and search_nearby_overpass
from therapist_finder.py (no Streamlit calls — those are patched out below).
"""
import logging
import sys
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from api.dependencies import get_current_user

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from therapist_finder import (
    CURATED_PLATFORMS,
    search_nearby_overpass,
    haversine_km,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/support", tags=["Support"])


# ── Schema ────────────────────────────────────────────────────────────────────

class NearbySearchRequest(BaseModel):
    lat: float
    lng: float
    radius_km: Optional[int] = 5   # 2 / 5 / 10 / 20


# ── GET /api/support ──────────────────────────────────────────────────────────

@router.get(
    "",
    summary="Get curated mental health support platforms",
)
async def get_support(current_user: dict = Depends(get_current_user)):
    """
    Returns a list of curated, verified mental health support platforms
    sourced from therapist_finder.CURATED_PLATFORMS.

    Crisis numbers (India):
    - iCall: 9152987821
    - Vandrevala Foundation: 1860-2662-345
    - Nimhans: 080-46110007
    - Emergency: 112
    """
    platforms = []
    for p in CURATED_PLATFORMS:
        platforms.append({
            "name":        p.get("name", ""),
            "speciality":  p.get("speciality", ""),
            "description": p.get("description", ""),
            "url":         p.get("url", ""),
            "phone":       p.get("phone", None),
            "rating":      p.get("rating", None),
            "icon":        p.get("icon", ""),
            "free":        p.get("free", False),
            "tag":         p.get("tag", ""),
        })

    return {
        "platforms": platforms,
        "crisis": {
            "icall":      "9152987821",
            "vandrevala": "1860-2662-345",
            "nimhans":    "080-46110007",
            "emergency":  "112",
        },
    }


# ── POST /api/support/nearby ──────────────────────────────────────────────────

@router.post(
    "/nearby",
    summary="Find nearby mental health resources via OpenStreetMap",
)
async def nearby_support(
    body: NearbySearchRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Queries Overpass API (OpenStreetMap, completely free, no key needed)
    for mental health clinics near the supplied lat/lng.

    Clients obtain coordinates via the browser Geolocation API and pass them
    here. This endpoint never requests location itself.
    """
    radius_m = max(1000, min(body.radius_km * 1000, 20_000))  # clamp 1–20 km

    try:
        raw = search_nearby_overpass(
            lat=body.lat,
            lng=body.lng,
            radius_m=radius_m,
            specialty="Both",
        )
    except Exception as exc:
        logger.error("Overpass search failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Could not reach the location search service. Please try again.",
        )

    # Add real distance and sanitise fields
    results = []
    for place in raw:
        dist = haversine_km(body.lat, body.lng, place["lat"], place["lng"])
        results.append({
            "name":         place.get("name", "Unknown"),
            "address":      place.get("address", "Address not listed"),
            "phone":        place.get("phone") or None,
            "website":      place.get("website") or None,
            "specialty":    place.get("specialty", "Mental Health Clinic"),
            "distance_km":  round(dist, 1),
            "lat":          place["lat"],
            "lng":          place["lng"],
        })

    # Sort by distance ascending
    results.sort(key=lambda r: r["distance_km"])

    return {"results": results, "count": len(results)}
