"""
api/dependencies.py
Shared FastAPI dependency: get_current_user
Extracts and validates the Bearer JWT token from the Authorization header.
"""
import sqlite3
from pathlib import Path

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from api.auth_utils import decode_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

DB_PATH = Path(__file__).parent.parent / "mood_system.db"


def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """
    FastAPI dependency that validates the JWT and returns the current user dict.
    Raises HTTP 401 if token is missing or invalid.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return decode_token(token)


def get_user_by_id(user_id: int) -> dict | None:
    """
    Fetch a safe user record (no password fields) from the DB by user_id.
    Returns None if not found.
    """
    try:
        conn = sqlite3.connect(str(DB_PATH))
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, username, email FROM users WHERE id = ? AND is_active = 1",
            (user_id,),
        )
        row = cursor.fetchone()
        conn.close()
        if row:
            uid, username, email = row
            return {"id": uid, "name": username, "email": email}
        return None
    except sqlite3.Error:
        return None


def get_user_by_email(email: str) -> dict | None:
    """
    Fetch a user record (including password fields for verification) from the DB by email.
    Returns full row needed for authentication — caller must not expose these fields.
    """
    try:
        conn = sqlite3.connect(str(DB_PATH))
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, username, email, password_hash, salt, is_active FROM users WHERE email = ?",
            (email.lower().strip(),),
        )
        row = cursor.fetchone()
        conn.close()
        if row:
            uid, username, email_db, password_hash, salt, is_active = row
            return {
                "id": uid,
                "username": username,
                "email": email_db,
                "password_hash": password_hash,
                "salt": salt,
                "is_active": is_active,
            }
        return None
    except sqlite3.Error:
        return None
