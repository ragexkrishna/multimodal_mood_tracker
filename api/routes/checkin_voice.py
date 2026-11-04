"""
api/routes/checkin_voice.py
Voice check-in analysis endpoint.

Accepts audio file upload, delegates inference to analyze_voice() in voice.py,
and cleans up temporary files in a try...finally block.
"""
import logging
import os
import sys
import tempfile
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile, status

# Import analyze_voice from voice.py
sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from voice import analyze_voice

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/check-in", tags=["Check-In"])

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB limit


@router.post(
    "/voice",
    summary="Analyze audio sample for voice emotion & mood",
    status_code=status.HTTP_200_OK,
)
async def analyze_voice_endpoint(file: UploadFile = File(...)):
    """
    Process an uploaded audio file and return voice emotion analysis.
    Supported formats: webm, wav, mp3, ogg, etc.
    """
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No audio file provided.",
        )

    # Read uploaded bytes
    try:
        content = await file.read()
    except Exception as e:
        logger.error("Failed to read uploaded file: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not read uploaded audio file.",
        )

    if not content or len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded audio file is empty.",
        )

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Audio recording exceeds 10MB limit.",
        )

    # Create temporary file for processing with safe cleanup
    temp_file_path = None
    try:
        suffix = Path(file.filename).suffix if file.filename else ".webm"
        if not suffix:
            suffix = ".webm"

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(content)
            temp_file_path = tmp.name

        # Run analysis
        result = analyze_voice(content)

        if not result:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="We couldn't analyze that recording. Please try recording again or continue without voice.",
            )

        return {
            "status": "success",
            "emotion": result["emotion"],
            "mood": result["mood"],
            "confidence": result["confidence"],
            "all_probs": result.get("all_probs"),
            "disclaimer": "AI estimate · Not a medical diagnosis. Please consult a qualified mental health professional for clinical advice.",
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error("Voice analysis endpoint error: %s", str(e), exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="We couldn't analyze that recording. Please try recording again.",
        )
    finally:
        # Safe cleanup of temporary file
        if temp_file_path and os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
            except Exception as cleanup_err:
                logger.warning("Failed to remove temp file %s: %s", temp_file_path, str(cleanup_err))
