/**
 * src/services/api.js
 * Centralized MindFul API client.
 *
 * All API communication goes through this module — no raw fetch() calls in components.
 *
 * Configuration:
 *   VITE_API_URL env variable (defaults to http://localhost:8000/api)
 *
 * Authentication:
 *   JWT token stored in localStorage under key "mindful_token".
 *   Attached automatically as `Authorization: Bearer <token>` on every request.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const TOKEN_KEY = 'mindful_token';

// ── Token helpers ─────────────────────────────────────────────────────────────

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Parse JSON body
  let data;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = { detail: await response.text() };
  }

  if (!response.ok) {
    const error = new Error(data?.detail || `Request failed: ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ── Health ────────────────────────────────────────────────────────────────────

/**
 * Check whether the FastAPI server is reachable.
 * Returns true if the server responds with status "ok", false otherwise.
 */
export async function checkHealth() {
  try {
    const data = await fetch(`${BASE_URL}/health`).then((r) => r.json());
    return data?.status === 'ok';
  } catch {
    return false;
  }
}

// ── Authentication ────────────────────────────────────────────────────────────

/**
 * Register a new account.
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @returns {{ access_token: string, user: { id, name, email } }}
 */
export async function register(name, email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  if (data.access_token) setToken(data.access_token);
  return data;
}

/**
 * Log in with email and password.
 * @param {string} email
 * @param {string} password
 * @returns {{ access_token: string, user: { id, name, email } }}
 */
export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.access_token) setToken(data.access_token);
  return data;
}

/**
 * Log out. Clears the local token and notifies the server.
 */
export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' });
  } catch {
    // Even if the server call fails, clear the token locally
  } finally {
    clearToken();
  }
}

/**
 * Get the currently authenticated user's profile.
 * Throws if not authenticated or token is expired.
 * @returns {{ id, name, email }}
 */
export async function getCurrentUser() {
  return request('/auth/me');
}

// ── Check-In ──────────────────────────────────────────────────────────────────

/**
 * Analyze an audio recording for voice emotion & mood.
 * Accepts a browser audio Blob (e.g. webm/wav format).
 * @param {Blob} audioBlob
 * @returns {{ status: string, emotion: string, mood: string, confidence: number|null, disclaimer: string }}
 */
export async function analyzeVoice(audioBlob) {
  const token = getToken();
  const formData = new FormData();

  // Derive the correct extension from the blob's actual MIME type
  const mime = audioBlob.type || 'audio/webm';
  const ext = mime.includes('ogg') ? '.ogg' : mime.includes('mp4') ? '.m4a' : '.webm';
  formData.append('file', audioBlob, `recording${ext}`);

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${BASE_URL}/check-in/voice`, {
    method: 'POST',
    headers,
    body: formData,
  });

  let data;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = { detail: await response.text() };
  }

  if (!response.ok) {
    const error = new Error(data?.detail || "We couldn't analyze that recording.");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Analyze a captured camera frame for facial emotion & mood.
 * @param {Blob} imageBlob
 * @returns {{ status: string, emotion?: string, mood?: string, confidence?: number|null, face_detected: boolean }}
 */
export async function analyzeFacialExpression(imageBlob) {
  const token = getToken();
  const formData = new FormData();
  formData.append('file', imageBlob, 'frame.jpg');

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${BASE_URL}/check-in/facial`, {
    method: 'POST',
    headers,
    body: formData,
  });

  let data;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = { detail: await response.text() };
  }

  if (!response.ok) {
    const error = new Error(data?.detail || "We couldn't analyze that image.");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Submit a multimodal check-in.
 * @param {{ selfMood, feelings, reflection, voiceRecording, facialInput }} data
 * @returns {{ status, result: { mood, confidence, source }, disclaimer }}
 */
export async function submitCheckIn(data) {
  return request('/check-in', {
    method: 'POST',
    body: JSON.stringify({
      selfMood: data.selfMood,
      feelings: data.feelings || [],
      reflection: data.reflection || '',
      voiceRecording: data.voiceRecording || null,
      facialInput: data.facialInput || null,
    }),
  });
}

// ── Mood History ──────────────────────────────────────────────────────────────

/**
 * Get the current user's mood history.
 * @param {string} [range] - Optional range: '7d' | '30d' | '3m' | '6m'
 * @returns {{ history: Array<{ date, timestamp, mood, intensity, notes, tags, signals_used, confidence }> }}
 */
export async function getMoodHistory(range) {
  const qs = range ? `?range=${encodeURIComponent(range)}` : '';
  return request(`/mood/history${qs}`);
}

// ── Journal ───────────────────────────────────────────────────────────────────

/**
 * Create a new journal entry.
 * @param {string} content - The text content of the journal entry.
 * @returns {JournalEntry} The newly created entry with id, date, entry, mood, tags, intensity.
 */
export async function createJournalEntry(content) {
  return request('/journal', {
    method: 'POST',
    body: JSON.stringify({ entry: content, mood_tags: [], intensity: 5 }),
  });
}

/**
 * @deprecated Use createJournalEntry(content) instead.
 */
export async function createJournal(entry, moodTags = [], intensity = 5) {
  return request('/journal', {
    method: 'POST',
    body: JSON.stringify({ entry, mood_tags: moodTags, intensity }),
  });
}

/**
 * Get all journal entries for the current user (newest first).
 * @returns {JournalEntry[]}
 */
export async function getJournalEntries() {
  return request('/journal');
}

/** @deprecated Use getJournalEntries() */
export async function getJournals() {
  return request('/journal');
}

/**
 * Get a single journal entry by ID.
 * @param {number} id
 * @returns {JournalEntry}
 */
export async function getJournal(id) {
  return request(`/journal/${id}`);
}

/**
 * Delete a journal entry by ID.
 * @param {number} id
 */
export async function deleteJournalEntry(id) {
  return request(`/journal/${id}`, { method: 'DELETE' });
}

/** @deprecated Use deleteJournalEntry(id) */
export async function deleteJournal(id) {
  return request(`/journal/${id}`, { method: 'DELETE' });
}

// NOTE: updateJournalEntry is NOT implemented — the backend does not support PUT/PATCH on journal entries.

// ── AI Companion ──────────────────────────────────────────────────────────────

/**
 * Send a message to the MindFulMate companion.
 * @param {Array<{ role: 'user'|'assistant', content: string }>} messages
 * @param {string} message
 * @returns {{ response: string }}
 */
export async function sendChatMessage(messages, message) {
  return request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ messages, message }),
  });
}

// ── Wellness ──────────────────────────────────────────────────────────────────

/**
 * Get wellness exercises and resources.
 * @returns {{ exercises: [], message: string }}
 */
export async function getWellness() {
  return request('/wellness');
}

// ── Support ───────────────────────────────────────────────────────────────────

/**
 * Get curated mental health support platforms and crisis numbers.
 * @returns {{ platforms: Array, crisis: { icall, vandrevala, nimhans, emergency } }}
 */
export async function getSupportResources() {
  return request('/support');
}

/** @deprecated Use getSupportResources() */
export async function getSupport() {
  return request('/support');
}

/**
 * Find nearby mental health resources via OpenStreetMap/Overpass.
 * Coordinates must come from the browser Geolocation API (explicit user action).
 * @param {number} lat
 * @param {number} lng
 * @param {number} [radius_km=5]
 * @returns {{ results: Array, count: number }}
 */
export async function getNearbySupport(lat, lng, radius_km = 5) {
  return request('/support/nearby', {
    method: 'POST',
    body: JSON.stringify({ lat, lng, radius_km }),
  });
}

// ── Named export object (for convenience) ─────────────────────────────────────

const api = {
  checkHealth,
  register,
  login,
  logout,
  getCurrentUser,
  submitCheckIn,
  analyzeVoice,
  analyzeFacialExpression,
  getMoodHistory,
  createJournal,
  getJournals,
  getJournal,
  deleteJournal,
  sendChatMessage,
  getWellness,
  getSupport,
  getSupportResources,
  getNearbySupport,
};

export default api;
