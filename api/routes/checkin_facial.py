"""
api/routes/checkin_facial.py
Facial check-in analysis endpoint.

Accepts an image upload, delegates inference to analyze_facial_frame() in
facial_analysis.py, and never persists uploaded frames.
"""
import logging
import sys
from io import BytesIO
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from facial_analysis import analyze_facial_frame

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/check-in", tags=["Check-In"])

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB limit
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}


def _validate_image_bytes(content: bytes) -> None:
    """Validate MIME-decoded bytes represent a readable image."""
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image is empty.",
        )

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image exceeds 5MB limit.",
        )

    try:
        with Image.open(BytesIO(content)) as img:
            img.verify()
        with Image.open(BytesIO(content)) as img:
            img.load()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        logger.warning("Invalid image upload rejected: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. Please capture a clear photo and try again.",
        )


@router.post(
    "/facial",
    summary="Analyze a facial expression image for emotion & mood",
    status_code=status.HTTP_200_OK,
)
async def analyze_facial_endpoint(file: UploadFile = File(...)):
    """
    Process an uploaded image frame and return facial emotion analysis.
    Supported formats: JPEG, PNG, WebP.
    """
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No image file provided.",
        )

    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Please use JPEG, PNG, or WebP.",
        )

    try:
        content = await file.read()
    except Exception as exc:
        logger.error("Failed to read uploaded image: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not read uploaded image.",
        )

    _validate_image_bytes(content)

    try:
        result = analyze_facial_frame(content)

        if result is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="We couldn't analyze that image. Please try again or continue without facial analysis.",
            )

        if result.get("status") == "no_face":
            return {
                "status": "no_face",
                "face_detected": False,
            }

        return {
            "status": "success",
            "emotion": result["emotion"],
            "mood": result["mood"],
            "confidence": result.get("confidence"),
            "face_detected": True,
            "disclaimer": "AI estimate · Not a medical diagnosis. Please consult a qualified mental health professional for clinical advice.",
        }

    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Facial analysis endpoint error: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="We couldn't analyze that image. Please try again.",
        )
