"""
api/routes/checkin.py
POST /api/check-in — Multimodal check-in endpoint.

Fuses self-reported mood, text reflection (VADER), and optional voice/facial
analysis results into a single mood entry saved to the database.
"""
import logging
import sys
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status

from api.dependencies import get_current_user
from api.schemas.checkin import CheckInRequest, CheckInResponse, CheckInResultData

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from backend import detect_mood
from login import UserManager

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Check-In"])
_user_manager = UserManager()

# Map React selfMood IDs → human-readable label + VADER hint words
SELF_MOOD_MAP = {
    "great":     {"label": "Great",     "text_hint": "happy excited wonderful joyful"},
    "good":      {"label": "Good",      "text_hint": "good content calm peaceful"},
    "okay":      {"label": "Okay",      "text_hint": "okay neutral fine"},
    "low":       {"label": "Low",       "text_hint": "sad tired low exhausted"},
    "difficult": {"label": "Difficult", "text_hint": "sad stressed anxious overwhelmed"},
}


@router.post(
    "/check-in",
    response_model=CheckInResponse,
    status_code=status.HTTP_200_OK,
    summary="Submit a multimodal emotional check-in",
)
async def submit_check_in(
    body: CheckInRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Accept self-reported mood, feelings, optional reflection text, and optional
    voice/facial analysis results.  Runs VADER sentiment analysis on the reflection
    when provided.  Fuses all available signals into a final mood determination and
    saves the result to the user's mood history.
    """
    user_id = current_user["user_id"]

    mood_info = SELF_MOOD_MAP.get(body.selfMood, {"label": body.selfMood, "text_hint": "okay"})
    feeling_text = " ".join(body.feelings) if body.feelings else ""
    reflection = (body.reflection or "").strip()

    # --- Collect multimodal signal moods ----------------------------------------
    signals_used = ["self_report"]
    signal_moods = []

    # Self-reported mood → numeric seed
    self_mood_normalized = (
        "happy" if body.selfMood in ("great", "good")
        else "sad" if body.selfMood in ("low", "difficult")
        else "neutral"
    )

    # Voice analysis result (passed from frontend after /check-in/voice)
    voice_mood = None
    if isinstance(body.voiceRecording, dict) and body.voiceRecording.get("mood"):
        voice_mood = str(body.voiceRecording["mood"]).lower()
        signal_moods.append(voice_mood)
        signals_used.append("voice")

    # Facial analysis result (passed from frontend after /check-in/facial)
    facial_mood = None
    if isinstance(body.facialInput, dict) and body.facialInput.get("mood"):
        facial_mood = str(body.facialInput["mood"]).lower()
        signal_moods.append(facial_mood)
        signals_used.append("facial")

    # Text/VADER detection on reflection
    text_mood = None
    if reflection:
        signals_used.append("text")
        analysis_text = " ".join(filter(None, [reflection, feeling_text, mood_info["text_hint"]]))
        try:
            text_mood = detect_mood(analysis_text)
            signal_moods.append(text_mood)
        except Exception as e:
            logger.warning("detect_mood failed: %s", e)

    # --- Fuse moods (simple majority / priority) ---------------------------------
    if signal_moods:
        # Count votes
        mood_votes = {}
        for m in signal_moods:
            mood_votes[m] = mood_votes.get(m, 0) + 1
        fused_mood = max(mood_votes, key=mood_votes.get)
    else:
        fused_mood = self_mood_normalized

    # --- Build notes for the DB --------------------------------------------------
    notes_parts = []
    if reflection:
        notes_parts.append(reflection)
    else:
        notes_parts.append(f"Self-reported mood: {mood_info['label']}")
    if voice_mood:
        notes_parts.append(f"[Voice: {voice_mood}]")
    if facial_mood:
        notes_parts.append(f"[Facial: {facial_mood}]")
    notes_str = " | ".join(notes_parts)

    # --- Persist to DB -----------------------------------------------------------
    try:
        intensity = {"great": 9, "good": 7, "okay": 5, "low": 3, "difficult": 2}.get(
            body.selfMood, 5
        )
        tags = list(body.feelings) + [f"signal:{s}" for s in signals_used if s != "self_report"]
        _user_manager.save_mood_entry(
            user_id=user_id,
            journal_entry=notes_str,
            mood_tags=tags,
            intensity=intensity,
            mood=fused_mood,
        )
    except Exception as e:
        logger.error("save_mood_entry failed for user %s: %s", user_id, e)

    # Determine confidence/source for the response
    if len(signals_used) > 1:
        source = "multimodal"
        # Simple confidence proxy: 0.7 base + 0.1 per extra signal
        confidence = round(0.7 + 0.1 * (len(signals_used) - 1), 2)
    elif text_mood:
        source = "text"
        confidence = 0.65
    else:
        source = "self_report"
        confidence = None

    return CheckInResponse(
        status="success",
        result=CheckInResultData(
            mood=fused_mood,
            confidence=confidence,
            source=source,
        ),
    )
