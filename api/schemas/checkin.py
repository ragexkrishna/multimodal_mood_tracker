"""
api/schemas/checkin.py
Pydantic models for the multimodal check-in request and response.
"""
from typing import Any, Optional
from pydantic import BaseModel


class CheckInRequest(BaseModel):
    selfMood: str                                    # 'great'|'good'|'okay'|'low'|'difficult'
    feelings: list[str] = []                         # selected feeling chips
    reflection: Optional[str] = ""                  # free-text reflection (may be empty)
    voiceRecording: Optional[Any] = None             # voice analysis result object (or null)
    facialInput: Optional[Any] = None               # facial analysis result object (or null)


class CheckInResultData(BaseModel):
    mood: str
    confidence: Optional[float] = None
    source: str = "text"                   # 'text' | 'multimodal' (future)


class CheckInResponse(BaseModel):
    status: str
    result: CheckInResultData
    disclaimer: str = (
        "AI estimate · Not a medical diagnosis. "
        "Please consult a qualified mental health professional for clinical advice."
    )


class JournalCreateRequest(BaseModel):
    entry: str
    mood_tags: list[str] = []
    intensity: int = 5                     # 1–10 scale


class JournalEntry(BaseModel):
    id: int
    date: str
    entry: str
    mood: str
    tags: list[str]
    intensity: int


class ChatMessage(BaseModel):
    role: str    # 'user' | 'assistant'
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = []
    message: str


class ChatResponse(BaseModel):
    response: str
