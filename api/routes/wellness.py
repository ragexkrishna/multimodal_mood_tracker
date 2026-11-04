"""
api/routes/wellness.py
GET /api/wellness — Wellness content stub.
Returns a basic structure for the React wellness page.
Full exercise content and personalised recommendations will be added
when the wellness engine is integrated in a later step.
"""
from fastapi import APIRouter, Depends
from api.dependencies import get_current_user

router = APIRouter(prefix="/wellness", tags=["Wellness"])

# Static guided exercise catalogue — will be personalised per user in a future step
WELLNESS_EXERCISES = [
    {
        "id": "box-breathing",
        "title": "Box Breathing",
        "duration_seconds": 240,
        "description": "A simple 4-4-4-4 breathing pattern that activates your parasympathetic nervous system.",
        "type": "breathing",
    },
    {
        "id": "5-4-3-2-1-grounding",
        "title": "5-4-3-2-1 Grounding",
        "duration_seconds": 180,
        "description": "Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
        "type": "grounding",
    },
    {
        "id": "progressive-relaxation",
        "title": "Progressive Muscle Relaxation",
        "duration_seconds": 300,
        "description": "Tense and release each muscle group from toes to head.",
        "type": "relaxation",
    },
]


@router.get(
    "",
    summary="Get wellness exercises and resources",
)
async def get_wellness(current_user: dict = Depends(get_current_user)):
    return {
        "exercises": WELLNESS_EXERCISES,
        "message": "Explore these guided exercises at your own pace.",
    }
