"""
api/routes/ai.py
POST /api/ai/chat — MindFulMate companion chat endpoint.

Wraps chatbot.get_chatbot_response() which uses Gemini 2.5 Flash
(with keyword-based fallback when no API key is configured).

IMPORTANT: MindFulMate is a wellness companion, NOT a medical diagnostic system.
The system prompt in chatbot.py already enforces this boundary.
"""
import logging
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, status

from api.dependencies import get_current_user
from api.schemas.checkin import ChatRequest, ChatResponse

_env_path = Path(__file__).parent.parent / ".env"
load_dotenv(dotenv_path=_env_path)

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from chatbot import get_chatbot_response, get_fallback_response

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai", tags=["AI Companion"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or None


@router.post(
    "/chat",
    response_model=ChatResponse,
    summary="Send a message to the MindFulMate companion",
)
async def chat(
    body: ChatRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Forward a conversation to the MindFulMate companion.
    Uses Gemini 2.5 Flash when GEMINI_API_KEY is configured, otherwise
    returns a thoughtful keyword-based fallback response.

    MindFulMate provides emotional support and wellness guidance only.
    It does NOT provide medical diagnoses.
    """
    # Build message list including the new user message
    messages = [{"role": m.role, "content": m.content} for m in body.messages]
    messages.append({"role": "user", "content": body.message})

    try:
        response_text = get_chatbot_response(messages, GEMINI_API_KEY)
    except Exception as e:
        logger.error("AI chat error: %s", e)
        # Fall back to keyword-based response rather than surfacing the error
        try:
            response_text = get_fallback_response(body.message)
        except Exception as fallback_err:
            logger.error("Fallback response error: %s", fallback_err)
            response_text = "I'm here to listen. Would you like to share what's on your mind?"

    if not response_text or not response_text.strip():
        response_text = "I'm here to support you. How are you feeling today?"

    return ChatResponse(response=response_text)
