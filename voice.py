"""
voice.py
Voice emotion analysis module for the multimodal mood tracker.
Handles audio recording via Streamlit, MFCC feature extraction,
and emotion prediction using a pre-trained Random Forest model.
"""

import os
import io
import numpy as np
import librosa
import joblib
import streamlit as st
import pandas as pd
from datetime import datetime

MODEL_PATH = "voice_emotion_model.pkl"
LABEL_ENCODER_PATH = "voice_label_encoder.pkl"
SAMPLE_RATE = 22050
N_MFCC = 40

# Emotion → Mood mapping (consistent with facial_analysis.py)
EMOTION_TO_MOOD = {
    'happy': 'happy',
    'neutral': 'neutral',
    'sad': 'sad',
    'angry': 'sad',
    'fear': 'sad',
    'disgust': 'sad',
}

MOOD_EMOJIS = {
    'happy': '😊',
    'sad': '😔',
    'neutral': '😐',
}

EMOTION_EMOJIS = {
    'happy': '😄',
    'sad': '😢',
    'angry': '😡',
    'fear': '😨',
    'disgust': '🤢',
    'neutral': '😐',
}


@st.cache_resource
def load_voice_model():
    """Load the trained voice emotion model and label encoder."""
    if not os.path.exists(MODEL_PATH):
        return None, None
    if not os.path.exists(LABEL_ENCODER_PATH):
        return None, None
    try:
        clf = joblib.load(MODEL_PATH)
        le = joblib.load(LABEL_ENCODER_PATH)
        return clf, le
    except Exception as e:
        st.error(f"Error loading voice model: {str(e)}")
        return None, None


_VOICE_MODEL_CACHE = None

def load_voice_model_raw():
    """Load the trained model and label encoder without Streamlit dependencies, cached in memory."""
    global _VOICE_MODEL_CACHE
    if _VOICE_MODEL_CACHE is not None:
        return _VOICE_MODEL_CACHE

    if not os.path.exists(MODEL_PATH) or not os.path.exists(LABEL_ENCODER_PATH):
        return None, None
    try:
        clf = joblib.load(MODEL_PATH)
        le = joblib.load(LABEL_ENCODER_PATH)
        _VOICE_MODEL_CACHE = (clf, le)
        return _VOICE_MODEL_CACHE
    except Exception:
        return None, None


def _detect_suffix(audio_bytes: bytes) -> str:
    """
    Sniff the first few bytes to guess a file extension for temp file creation.
    This helps macOS audioread (ExtAudioFile) identify the codec.
    """
    if audio_bytes[:4] == b'OggS':
        return '.ogg'
    if audio_bytes[:4] == b'RIFF':
        return '.wav'
    if audio_bytes[:3] == b'ID3' or audio_bytes[:2] == b'\xff\xfb':
        return '.mp3'
    if audio_bytes[:4] == b'fLaC':
        return '.flac'
    # webm/mkv magic bytes
    if audio_bytes[:4] == b'\x1a\x45\xdf\xa3':
        return '.webm'
    return '.audio'


def _load_audio_robust(audio_bytes: bytes):
    """
    Try multiple strategies to decode audio bytes into a float32 numpy array.

    Strategy 1: librosa.load via BytesIO — works for WAV, OGG, FLAC, MP3 (soundfile/audioread).
    Strategy 2: Write to a temp file with correct extension and let librosa/audioread use macOS
                native codecs (ExtAudioFile), which supports webm/m4a/aac even without ffmpeg.
    Returns (audio_array, sample_rate) or raises on total failure.
    """
    import logging
    log = logging.getLogger(__name__)

    # --- Strategy 1: in-memory ---
    try:
        audio, sr = librosa.load(io.BytesIO(audio_bytes), sr=SAMPLE_RATE, duration=3.0)
        if len(audio) > 0:
            return audio, sr
    except Exception as e1:
        log.debug("Strategy 1 (BytesIO) failed: %s", e1)

    # --- Strategy 2: temp file with correct extension (triggers OS-level decoders) ---
    try:
        import tempfile, os
        suffix = _detect_suffix(audio_bytes)
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name
        try:
            audio, sr = librosa.load(tmp_path, sr=SAMPLE_RATE, duration=3.0)
            if len(audio) > 0:
                return audio, sr
        finally:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass
    except Exception as e2:
        log.debug("Strategy 2 (temp file) failed: %s", e2)

    raise RuntimeError("All audio decoding strategies failed.")


def analyze_voice(audio_bytes):
    """
    Standalone reusable API function for voice emotion analysis.
    Does not depend on Streamlit state or script run context.
    Returns dict: {"emotion": str, "mood": str, "confidence": float, "all_probs": dict}
    """
    import logging
    log = logging.getLogger(__name__)
    try:
        clf, le = load_voice_model_raw()
        if clf is None:
            log.warning("Voice model not loaded — check MODEL_PATH and LABEL_ENCODER_PATH.")
            return None

        # Robust audio loading (handles WAV, OGG, webm, m4a without ffmpeg)
        try:
            audio, sr = _load_audio_robust(audio_bytes)
        except Exception as load_err:
            log.warning("Audio decoding failed entirely: %s", load_err)
            return None

        target_length = SAMPLE_RATE * 3
        if len(audio) < target_length:
            audio = np.pad(audio, (0, target_length - len(audio)))
        else:
            audio = audio[:target_length]

        if len(audio) == 0:
            return None

        mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)
        mfcc_delta = librosa.feature.delta(mfcc)
        mfcc_delta2 = librosa.feature.delta(mfcc, order=2)

        features = np.concatenate([
            np.mean(mfcc, axis=1),
            np.std(mfcc, axis=1),
            np.mean(mfcc_delta, axis=1),
            np.std(mfcc_delta, axis=1),
            np.mean(mfcc_delta2, axis=1),
            np.std(mfcc_delta2, axis=1),
        ]).reshape(1, -1)

        pred_idx = clf.predict(features)[0]
        proba = clf.predict_proba(features)[0]

        raw_emotion = str(le.inverse_transform([pred_idx])[0])
        confidence_val = float(proba[pred_idx])
        mood = EMOTION_TO_MOOD.get(raw_emotion.lower(), 'neutral')

        all_probs = {
            str(le.inverse_transform([i])[0]): round(float(p), 4)
            for i, p in enumerate(proba)
        }

        return {
            "emotion": raw_emotion.capitalize(),
            "mood": mood,
            "confidence": round(confidence_val, 2),
            "all_probs": all_probs,
        }
    except Exception as e:
        logging.getLogger(__name__).warning("Voice analysis error: %s", str(e))
        return None



def extract_mfcc_features(audio_bytes):
    """
    Extract MFCC + delta + delta-delta features from raw audio bytes.
    Returns feature vector ready for model inference.
    """
    try:
        audio_buffer = io.BytesIO(audio_bytes)
        audio, sr = librosa.load(audio_buffer, sr=SAMPLE_RATE, duration=3.0)

        # Pad or trim to exactly 3 seconds
        target_length = SAMPLE_RATE * 3
        if len(audio) < target_length:
            audio = np.pad(audio, (0, target_length - len(audio)))
        else:
            audio = audio[:target_length]

        if len(audio) == 0:
            return None

        mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)
        mfcc_delta = librosa.feature.delta(mfcc)
        mfcc_delta2 = librosa.feature.delta(mfcc, order=2)

        features = np.concatenate([
            np.mean(mfcc, axis=1),
            np.std(mfcc, axis=1),
            np.mean(mfcc_delta, axis=1),
            np.std(mfcc_delta, axis=1),
            np.mean(mfcc_delta2, axis=1),
            np.std(mfcc_delta2, axis=1),
        ])
        return features.reshape(1, -1)
    except Exception as e:
        st.error(f"Feature extraction error: {str(e)}")
        return None


def predict_voice_emotion(audio_bytes):
    """
    Run inference on audio bytes.
    Returns: (emotion, mood, confidence, all_probs_dict) or (None, None, None, None)
    """
    clf, le = load_voice_model()
    if clf is None:
        return None, None, None, None

    features = extract_mfcc_features(audio_bytes)
    if features is None:
        return None, None, None, None

    try:
        pred_idx = clf.predict(features)[0]
        proba = clf.predict_proba(features)[0]

        emotion = le.inverse_transform([pred_idx])[0]
        confidence = float(proba[pred_idx]) * 100
        mood = EMOTION_TO_MOOD.get(emotion, 'neutral')

        # Build all probabilities dict
        all_probs = {le.inverse_transform([i])[0]: float(p) * 100
                     for i, p in enumerate(proba)}

        return emotion, mood, confidence, all_probs
    except Exception as e:
        st.error(f"Prediction error: {str(e)}")
        return None, None, None, None


def map_emotion_to_mood(emotion):
    """Map a raw emotion label to a mood category."""
    return EMOTION_TO_MOOD.get(emotion, 'neutral')


def voice_mood_analysis():
    """
    Streamlit UI for voice-based mood detection.
    Returns: (mood, emotion, confidence, all_probs) or (None, None, None, None)
    """
    st.markdown("### 🎤 Voice Emotion Analysis")

    clf, le = load_voice_model()
    if clf is None:
        st.error("""
        ⚠️ **Voice model not found!**
        
        Please train the model first by running:
        ```bash
        source venv/bin/activate
        python train_voice_model.py
        ```
        """)
        return None, None, None, None

    st.info("🎙️ Record your voice and AI will detect your emotional state from how you speak.")
    st.markdown("""
    **Tips for best results:**
    - Speak naturally for **2-3 seconds**
    - Say anything — a sentence, count numbers, or just express yourself
    - Ensure your microphone is working and environment isn't too noisy
    """)

    audio_input = st.audio_input("🎤 Click to record (hold for 2-3 seconds)")

    if audio_input is not None:
        st.audio(audio_input, format="audio/wav")

        with st.spinner("🔄 Analyzing your voice..."):
            audio_bytes = audio_input.read()
            emotion, mood, confidence, all_probs = predict_voice_emotion(audio_bytes)

        if emotion and mood:
            st.success(f"**Analysis Complete!**")

            col1, col2 = st.columns(2)
            with col1:
                st.metric(
                    label="🎭 Detected Emotion",
                    value=f"{EMOTION_EMOJIS.get(emotion, '')} {emotion.capitalize()}"
                )
                st.metric(
                    label="😊 Mood Category",
                    value=f"{MOOD_EMOJIS.get(mood, '')} {mood.capitalize()}"
                )

            with col2:
                st.write("**Emotion Confidence Scores:**")
                if all_probs:
                    sorted_probs = sorted(all_probs.items(), key=lambda x: x[1], reverse=True)
                    for emo_name, score in sorted_probs[:4]:
                        emoji = EMOTION_EMOJIS.get(emo_name, '')
                        st.progress(
                            score / 100,
                            text=f"{emoji} {emo_name.capitalize()}: {score:.1f}%"
                        )

            # Store in session state for use in journal
            st.session_state.last_voice_analysis = {
                'emotion': emotion,
                'mood': mood,
                'confidence': confidence,
                'all_probs': all_probs,
                'timestamp': datetime.now()
            }

            # Save button
            if st.button("💾 Save Voice Analysis", key="save_voice_btn"):
                from login import save_voice_analysis_data
                if save_voice_analysis_data(
                    st.session_state.get('username', ''),
                    mood, emotion, confidence
                ):
                    st.success("✅ Voice analysis saved to history!")
                else:
                    st.error("❌ Failed to save. Make sure you're logged in.")

            return mood, emotion, confidence, all_probs
        else:
            st.warning("""
            😕 Could not analyze the audio. This might happen if:
            - The recording was too short (< 1 second)
            - The audio was too quiet or noisy
            - The format wasn't recognized
            
            Please try recording again.
            """)
            return None, None, None, None

    return None, None, None, None


def show_voice_analysis_history(username):
    """Display the user's voice analysis history from the database."""
    from login import user_manager

    if 'user_id' not in st.session_state:
        st.info("Please log in to view history.")
        return

    history = user_manager.get_voice_analysis_history(st.session_state.user_id)

    if not history:
        st.info("No voice analysis history yet. Record your first voice sample above!")
        return

    st.markdown("### 📊 Voice Analysis History")

    total = len(history)
    if total > 0:
        moods = [row[0] for row in history]
        most_common = max(set(moods), key=moods.count)

        col1, col2, col3 = st.columns(3)
        with col1:
            st.metric("Total Analyses", total)
        with col2:
            st.metric("Most Common Mood", most_common.capitalize())
        with col3:
            avg_conf = sum(row[2] for row in history if row[2]) / total
            st.metric("Avg Confidence", f"{avg_conf:.1f}%")

    st.markdown("#### Recent Analyses")
    for mood, emotion, confidence, created_at in history:
        emoji = EMOTION_EMOJIS.get(emotion, '🎭')
        mood_emoji = MOOD_EMOJIS.get(mood, '😐')
        conf_str = f"{confidence:.1f}%" if confidence else "N/A"
        with st.expander(f"{created_at} — {emoji} {emotion.capitalize()} → {mood_emoji} {mood.capitalize()} ({conf_str})"):
            col1, col2 = st.columns(2)
            with col1:
                st.metric("Detected Emotion", f"{emoji} {emotion.capitalize()}")
            with col2:
                st.metric("Mood", f"{mood_emoji} {mood.capitalize()}")
            if confidence:
                st.progress(confidence / 100, text=f"Confidence: {confidence:.1f}%")
