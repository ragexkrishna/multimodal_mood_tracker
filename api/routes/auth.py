"""
api/routes/auth.py
Authentication endpoints — register, login, logout, me.

Reuses UserManager from login.py for password hashing and DB operations.
Never exposes password, salt, or hash in any response.
"""
import logging
import sqlite3
from pathlib import Path

from fastapi import APIRouter, HTTPException, status, Depends

from api.auth_utils import create_access_token
from api.dependencies import get_current_user, get_user_by_email, get_user_by_id
from api.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    UserResponse,
)

# Reuse the existing UserManager — avoids duplicating password hashing logic
import sys
sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from login import UserManager

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])
_user_manager = UserManager()

DB_PATH = Path(__file__).parent.parent.parent / "mood_system.db"


def _derive_username(name: str) -> str:
    """
    Derive a username slug from a display name.
    Used since the existing DB schema requires a username field.
    e.g. "Krishna Shah" -> "krishnashah"
    """
    return "".join(name.lower().split())


# ── POST /api/auth/register ──────────────────────────────────────────────────


@router.post(
    "/register",
    response_model=LoginResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new account",
)
async def register(body: RegisterRequest):
    """
    Create a new user account.
    Returns a JWT access token and safe user info on success.
    """
    username = _derive_username(body.name)
    email = body.email.lower().strip()

    # Check if email already exists
    existing = get_user_by_email(email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    # Delegate registration to existing UserManager
    success, message = _user_manager.register_user(
        username=username,
        email=email,
        password=body.password,
    )
    if not success:
        # Username collision (derived from same name) — append a random suffix
        import secrets as _secrets
        username = username + _secrets.token_hex(3)
        success, message = _user_manager.register_user(
            username=username,
            email=email,
            password=body.password,
        )
        if not success:
            logger.error("Registration failed: %s", message)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unable to create your account. Please try again.",
            )

    # Fetch the newly created user
    user_row = get_user_by_email(email)
    if not user_row:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Account created but could not retrieve user info.",
        )

    token = create_access_token({
        "user_id": user_row["id"],
        "email": user_row["email"],
        "name": body.name.strip(),  # Store display name in token
    })

    return LoginResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse(
            id=user_row["id"],
            name=body.name.strip(),
            email=user_row["email"],
        ),
    )


# ── POST /api/auth/login ─────────────────────────────────────────────────────


@router.post(
    "/login",
    response_model=LoginResponse,
    summary="Log in with email and password",
)
async def login(body: LoginRequest):
    """
    Authenticate with email + password.
    Returns a JWT access token and safe user info.
    """
    email = body.email.lower().strip()

    user_row = get_user_by_email(email)
    if not user_row:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    if not user_row["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )

    # Verify password using existing UserManager method (avoids duplicating hash logic)
    password_ok = _user_manager.verify_password(
        password=body.password,
        salt=user_row["salt"],
        stored_hash=user_row["password_hash"],
    )
    if not password_ok:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    # Derive a display name from username (best effort)
    display_name = user_row["username"].replace("_", " ").title()

    token = create_access_token({
        "user_id": user_row["id"],
        "email": user_row["email"],
        "name": display_name,
    })

    return LoginResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse(
            id=user_row["id"],
            name=display_name,
            email=user_row["email"],
        ),
    )


# ── POST /api/auth/logout ────────────────────────────────────────────────────


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Log out (client-side token deletion)",
)
async def logout(current_user: dict = Depends(get_current_user)):
    """
    Logout endpoint. Since JWTs are stateless, the client is responsible
    for deleting the token. This endpoint confirms the request is received.
    """
    return {"status": "ok", "message": "Logged out successfully."}


# ── GET /api/auth/me ─────────────────────────────────────────────────────────


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get the currently authenticated user",
)
async def get_me(current_user: dict = Depends(get_current_user)):
    """
    Returns the safe user profile for the currently authenticated user.
    Requires a valid Bearer token.
    """
    user_id = current_user["user_id"]
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    # Use the display name from the JWT if available
    display_name = current_user.get("name", user["name"])
    return UserResponse(
        id=user["id"],
        name=display_name,
        email=user["email"],
    )
