"""
api/routes/journal.py
Journal CRUD endpoints.

Current storage: CSV files via backend.py (user_{username}_data.csv).
Row IDs are simulated using DataFrame index since CSV has no native IDs.

KNOWN LIMITATION: Row-index-based IDs are fragile if entries are
inserted/deleted concurrently. This will be migrated to SQLite in a
future step alongside proper ID columns.

Users can only access their own journals — data isolation is enforced
by requiring authentication and filtering by the authenticated user.
"""
import logging
import sys
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, status

from api.dependencies import get_current_user, get_user_by_id
from api.schemas.checkin import JournalCreateRequest, JournalEntry

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from backend import save_entry, load_data

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/journal", tags=["Journal"])


def _username_for(user_id: int) -> str:
    """Resolve a user_id to the username used in CSV filenames."""
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return user["name"].lower().replace(" ", "")


def _df_to_entries(df: pd.DataFrame) -> list[JournalEntry]:
    """Convert a mood DataFrame to a list of JournalEntry models."""
    entries = []
    for idx, row in df.iterrows():
        tags = row.get("Tags", [])
        if isinstance(tags, str):
            import json, ast
            try:
                tags = json.loads(tags)
            except Exception:
                try:
                    tags = ast.literal_eval(tags)
                except Exception:
                    tags = []
        entries.append(
            JournalEntry(
                id=int(idx),
                date=str(row.get("Date", "")),
                entry=str(row.get("Entry", "")),
                mood=str(row.get("Mood", "neutral")),
                tags=tags if isinstance(tags, list) else [],
                intensity=int(row.get("Intensity", 5)),
            )
        )
    # Return newest first
    return list(reversed(entries))


# ── POST /api/journal ────────────────────────────────────────────────────────


@router.post(
    "",
    response_model=JournalEntry,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new journal entry",
)
async def create_journal(
    body: JournalCreateRequest,
    current_user: dict = Depends(get_current_user),
):
    username = _username_for(current_user["user_id"])
    try:
        success, message = save_entry(
            username=username,
            journal_entry=body.entry,
            mood_tags=body.mood_tags,
            intensity=body.intensity,
        )
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=message or "Unable to save journal entry.",
            )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("create_journal error for user %s: %s", current_user["user_id"], e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process your journal entry.",
        )

    # Return the newly created entry
    df = load_data(username)
    if df.empty:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail="Entry saved but could not retrieve it.")
    last_idx = len(df) - 1
    row = df.iloc[last_idx]
    tags = row.get("Tags", [])
    if isinstance(tags, str):
        import json
        try:
            tags = json.loads(tags)
        except Exception:
            tags = []
    return JournalEntry(
        id=last_idx,
        date=str(row.get("Date", "")),
        entry=str(row.get("Entry", "")),
        mood=str(row.get("Mood", "neutral")),
        tags=tags if isinstance(tags, list) else [],
        intensity=int(row.get("Intensity", 5)),
    )


# ── GET /api/journal ─────────────────────────────────────────────────────────


@router.get(
    "",
    response_model=list[JournalEntry],
    summary="Get all journal entries for the current user",
)
async def get_journals(current_user: dict = Depends(get_current_user)):
    username = _username_for(current_user["user_id"])
    try:
        df = load_data(username)
    except Exception as e:
        logger.error("get_journals error for user %s: %s", current_user["user_id"], e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load your journal entries.",
        )
    return _df_to_entries(df)


# ── GET /api/journal/{id} ────────────────────────────────────────────────────


@router.get(
    "/{entry_id}",
    response_model=JournalEntry,
    summary="Get a single journal entry by index ID",
)
async def get_journal(
    entry_id: int,
    current_user: dict = Depends(get_current_user),
):
    username = _username_for(current_user["user_id"])
    try:
        df = load_data(username)
    except Exception as e:
        logger.error("get_journal error: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load journal entries.",
        )
    if df.empty or entry_id < 0 or entry_id >= len(df):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journal entry not found.")

    row = df.iloc[entry_id]
    tags = row.get("Tags", [])
    if isinstance(tags, str):
        import json
        try:
            tags = json.loads(tags)
        except Exception:
            tags = []
    return JournalEntry(
        id=entry_id,
        date=str(row.get("Date", "")),
        entry=str(row.get("Entry", "")),
        mood=str(row.get("Mood", "neutral")),
        tags=tags if isinstance(tags, list) else [],
        intensity=int(row.get("Intensity", 5)),
    )


# ── DELETE /api/journal/{id} ─────────────────────────────────────────────────


@router.delete(
    "/{entry_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a journal entry by index ID",
)
async def delete_journal(
    entry_id: int,
    current_user: dict = Depends(get_current_user),
):
    username = _username_for(current_user["user_id"])
    file_path = Path(__file__).parent.parent.parent / f"user_{username}_data.csv"

    try:
        df = load_data(username)
    except Exception as e:
        logger.error("delete_journal load error: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load journal entries.",
        )
    if df.empty or entry_id < 0 or entry_id >= len(df):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journal entry not found.")

    df = df.drop(df.index[entry_id]).reset_index(drop=True)
    try:
        df.to_csv(str(file_path), index=False)
    except Exception as e:
        logger.error("delete_journal save error: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete the journal entry.",
        )
    return {"status": "ok", "message": "Journal entry deleted."}
