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
