"""
api/routes/mood.py
GET /api/mood/history — Returns the authenticated user's mood entry history.

Reads from the SQLite mood_entries table via UserManager.load_user_data().
Returns a clean, frontend-friendly JSON structure.

Optional query param: ?range=7d | 30d | 3m | 6m
"""
import logging
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from api.dependencies import get_current_user

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from login import UserManager

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/mood", tags=["Mood"])
_user_manager = UserManager()

# Supported range → timedelta map
_RANGE_MAP = {
    "7d":  timedelta(days=7),
    "30d": timedelta(days=30),
    "3m":  timedelta(days=91),
    "6m":  timedelta(days=182),
}


@router.get(
    "/history",
    summary="Get mood history for the current user",
)
async def get_mood_history(
    range: Optional[str] = Query(default=None, description="Time range: 7d | 30d | 3m | 6m"),
    current_user: dict = Depends(get_current_user),
):
    """
    Returns the user's mood entry history from the SQLite database.
    Entries are returned newest first.
    History will be empty for new users.
    """
    user_id = current_user["user_id"]
    try:
        df = _user_manager.load_user_data(user_id)
    except Exception as e:
        logger.error("load_user_data failed for user %s: %s", user_id, e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load mood history.",
        )

    if df is None or df.empty:
        return {"history": []}

    # Optional date filtering
    cutoff = None
    if range and range in _RANGE_MAP:
        cutoff = datetime.utcnow() - _RANGE_MAP[range]

    entries = []
    for _, row in df.iterrows():
        raw_date = str(row.get("Date", ""))
        # Parse the datetime string returned by SQLite
        try:
            dt = datetime.fromisoformat(raw_date.replace(" ", "T"))
        except ValueError:
            dt = None

        if cutoff and dt and dt < cutoff:
            continue

        tags = row.get("Tags", [])
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(",") if t.strip()]
        elif not isinstance(tags, list):
            tags = []

        mood = str(row.get("Mood", "neutral")).lower()

        # Infer which signals contributed based on the notes field
        notes = str(row.get("Entry", ""))
        signals_used = ["self_report"]
        if notes and not notes.startswith("Self-reported mood:"):
            signals_used.append("text")

        entries.append({
            "date": dt.strftime("%Y-%m-%d") if dt else raw_date[:10],
            "timestamp": dt.isoformat() if dt else raw_date,
            "mood": mood,
            "intensity": int(row.get("Intensity", 5)) if row.get("Intensity") is not None else 5,
            "notes": notes,
            "tags": tags,
            "signals_used": signals_used,
            "confidence": None,
        })

    # Ensure newest first (load_user_data already returns DESC)
    return {"history": entries}
