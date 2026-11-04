"""
api/main.py
MindFul FastAPI application.

Run with:
    uvicorn api.main:app --reload --port 8000

Interactive API docs available at:
    http://localhost:8000/docs
"""
import logging
import sys
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Ensure project root is importable for login.py, backend.py, etc.
ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))

from api.routes import auth, checkin, checkin_voice, checkin_facial, journal, mood, ai, wellness, support

# ── Logging setup ────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ── Application ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="MindFul API",
    description=(
        "The backend bridge for the MindFul emotional wellness application.\n\n"
        "**Important:** MindFul provides AI-based wellness estimates only. "
        "It is NOT a medical diagnostic system. Always consult a qualified mental "
        "health professional for clinical advice."
    ),
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
# Allow the React development servers.
# In production, replace with the real domain(s).
ALLOWED_ORIGINS = [
    "http://localhost:5173",   # Vite default
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:5178",   # Current Vite dev server
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5178",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Global error handler (prevents Python tracebacks reaching the client) ────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled exception on %s: %s", request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Please try again."},
    )

# ── Health check ─────────────────────────────────────────────────────────────
@app.get(
    "/api/health",
    tags=["System"],
    summary="Health check",
)
async def health():
    """
    Returns a simple status response. Used by the React frontend
    to detect whether the API server is running.
    """
    return {"status": "ok", "service": "MindFul API"}

# ── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth.router,          prefix="/api")
app.include_router(checkin.router,       prefix="/api")
app.include_router(checkin_voice.router, prefix="/api")
app.include_router(checkin_facial.router, prefix="/api")
app.include_router(journal.router,       prefix="/api")
app.include_router(mood.router,          prefix="/api")
app.include_router(ai.router,            prefix="/api")
app.include_router(wellness.router,      prefix="/api")
app.include_router(support.router,       prefix="/api")

logger.info("MindFul API starting — interactive docs at /docs")
