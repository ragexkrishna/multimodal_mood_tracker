import cv2
import numpy as np
from deepface import DeepFace
import streamlit as st
from PIL import Image
import tempfile
import os
import pandas as pd
from datetime import datetime
import time
import base64
from io import BytesIO

def analyze_facial_expression(frame):
    """
    Analyze facial expression in a frame using DeepFace
    Returns: dominant emotion and confidence scores
    """
    try:
        # Convert frame to RGB (OpenCV uses BGR)
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Analyze the frame for emotions
        # Using 'opencv' for speed (retinaface is ~30x slower).
        # enforce_detection=False returns results even when no face is perfectly detected.
        analysis = DeepFace.analyze(
            img_path=rgb_frame,
            actions=['emotion'],
            enforce_detection=False,
            detector_backend='opencv',
            silent=True
        )
        
        if isinstance(analysis, list):
            analysis = analysis[0]  # Take the first face found
        
        emotions = analysis['emotion']
        dominant_emotion = analysis['dominant_emotion']
        region = analysis.get('region', {})
        
        return dominant_emotion, emotions, region
        
    except Exception as e:
        # st.error(f"Error in facial analysis: {str(e)}")
        return None, None, None

def map_emotion_to_mood(emotion):
    """
    Map facial expression emotion to mood categories consistent with text analysis
    """
    emotion_mapping = {
        'happy': 'happy',
        'sad': 'sad',
        'angry': 'sad',
        'surprise': 'happy', 
        'fear': 'sad',
        'disgust': 'sad',
        'neutral': 'neutral'
    }
    
    return emotion_mapping.get(emotion, 'neutral')

def draw_emotion_on_frame(frame, emotion, scores, region):
    """
    Draw emotion analysis results on the frame
    """
    try:
        if region and 'x' in region:
            x, y, w, h = region['x'], region['y'], region['w'], region['h']
            
            # Draw face rectangle
            cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 2)
            
            # Draw emotion text
            emotion_text = f"{emotion}: {scores.get(emotion, 0):.1f}%"
            cv2.putText(frame, emotion_text, (x, y - 10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            
            # Draw top emotion scores on the side
            y_offset = 30
            sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:3]
            for emote, score in sorted_scores:
                score_text = f"{emote}: {score:.1f}%"
                cv2.putText(frame, score_text, (10, y_offset), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
                y_offset += 25
        
        return frame
    except Exception as e:
        return frame

def analyze_facial_frame(image_bytes):
    """
    Standalone reusable API function for facial emotion analysis.
    Does not depend on Streamlit state or script run context.

    Args:
        image_bytes: Raw image bytes (JPEG, PNG, or WebP).

    Returns:
        dict with keys status, face_detected, emotion, mood, confidence — or
        {"status": "no_face", "face_detected": False} when no face is detected.
        Returns None on invalid image or analysis failure.
    """
    try:
        img = Image.open(BytesIO(image_bytes))
        img.verify()
        img = Image.open(BytesIO(image_bytes))
        frame = cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2BGR)

        emotion, scores, region = analyze_facial_expression(frame)

        if not emotion or not scores:
            return {
                "status": "no_face",
                "face_detected": False,
            }

        mood = map_emotion_to_mood(emotion)

        confidence = scores.get(emotion)
        if confidence is not None:
            confidence = round(float(confidence) / 100.0, 4)

        return {
            "status": "success",
            "face_detected": True,
            "emotion": emotion.capitalize(),
            "mood": mood,
            "confidence": confidence,
        }
    except Exception:
        return None


def process_camera_image(image_data, analysis_interval=2):
    """
    Process camera image and analyze facial expressions
    """
    # Convert image to OpenCV format
    img = Image.open(BytesIO(image_data))
    frame = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
    
    # Analyze the frame
    emotion, scores, region = analyze_facial_expression(frame)
    
    if emotion and scores:
        # Draw analysis on frame
        frame_with_overlay = draw_emotion_on_frame(frame.copy(), emotion, scores, region)
        
        # Convert back to PIL Image for display
        result_image = Image.fromarray(cv2.cvtColor(frame_with_overlay, cv2.COLOR_BGR2RGB))
        return emotion, scores, region, result_image
    
    return emotion, scores, region, Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))

def true_live_facial_analysis():
    """
    True live facial analysis using Streamlit's camera input with real-time processing
    """
    st.markdown("### 📷 Live Facial Expression Analysis")
    st.info("💡 **Tip**: Look at the camera - emotions will be detected and displayed in real-time!")
    
    # Initialize session state for analysis tracking
    if 'last_analysis_time' not in st.session_state:
        st.session_state.last_analysis_time = 0
    if 'latest_live_analysis' not in st.session_state:
        st.session_state.latest_live_analysis = None
    if 'analysis_count' not in st.session_state:
        st.session_state.analysis_count = 0
    
    col1, col2 = st.columns([2, 1])
    
    with col1:
        st.markdown("#### 🔴 Live Video Analysis")
        
        # Camera input with key that changes to force refresh
        camera_key = f"live_camera_{st.session_state.analysis_count}"
        camera_img = st.camera_input(
            "Look at the camera for real-time analysis...", 
            key=camera_key
        )
        
        if camera_img is not None:
            current_time = time.time()
            
            # Analyze every 2 seconds to reduce load
            if current_time - st.session_state.last_analysis_time >= 2:
                with st.spinner("🔄 Analyzing expression..."):
                    # Process the image
                    emotion, scores, region, processed_image = process_camera_image(
                        camera_img.getvalue()
                    )
                    
                    if emotion and scores:
                        mood = map_emotion_to_mood(emotion)
                        
                        # Update session state
                        st.session_state.latest_live_analysis = {
                            'emotion': emotion,
                            'scores': scores,
                            'mood': mood,
                            'region': region,
                            'timestamp': datetime.now()
                        }
                        st.session_state.last_analysis_time = current_time
                        st.session_state.analysis_count += 1
                        
                        # Display the processed image with overlay
                        st.image(processed_image, 
                                caption=f"Live Analysis: {emotion.capitalize()}",
                                use_container_width=True)
                        
                        # Show analysis results
                        st.markdown("#### 📊 Current Analysis")
                        
                        res_col1, res_col2 = st.columns(2)
                        with res_col1:
                            st.metric("🎭 Detected Emotion", emotion.capitalize())
                            st.metric("😊 Suggested Mood", mood.capitalize())
                        
                        with res_col2:
                            st.write("**Confidence Scores:**")
                            top_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:3]
                            for emotion_name, score in top_scores:
                                st.progress(score/100, text=f"{emotion_name.capitalize()}: {score:.1f}%")
                        
                        # Save button
                        if st.button("💾 Save This Analysis", key="save_live"):
                            if save_facial_analysis_data(
                                st.session_state.username, 
                                mood, 
                                emotion, 
                                scores
                            ):
                                st.success("Analysis saved to history!")
                                return mood, emotion, scores, camera_img.getvalue()
                    else:
                        st.warning("😕 No face detected. Please ensure your face is visible and well-lit.")
                        st.image(camera_img, caption="Current View", use_container_width=True)
            
            else:
                # Show latest analysis while waiting for next analysis
                if st.session_state.latest_live_analysis:
                    analysis = st.session_state.latest_live_analysis
                    st.info(f"🕒 Next analysis in {2 - (current_time - st.session_state.last_analysis_time):.1f}s")
                    
                    # Show current camera view
                    st.image(camera_img, caption="Live View - Analysis Active", use_container_width=True)
                    
                    # Show last results
                    st.markdown("#### 📊 Last Analysis")
                    col_a, col_b = st.columns(2)
                    with col_a:
                        st.metric("Emotion", analysis['emotion'].capitalize())
                        st.metric("Mood", analysis['mood'].capitalize())
                    with col_b:
                        top_score = max(analysis['scores'].items(), key=lambda x: x[1])
                        st.progress(top_score[1]/100, 
                                  text=f"Top: {top_score[0].capitalize()} ({top_score[1]:.1f}%)")
                else:
                    st.image(camera_img, caption="Initializing analysis...", use_container_width=True)
        
        else:
            st.info("👆 Click to start camera for live facial analysis")
    
    with col2:
        st.markdown("#### 📋 Live Analysis Guide")
        st.write("""
        **Real-time Features:**
        - ✅ Face detection rectangle
        - ✅ Live emotion overlay
        - ✅ Automatic analysis every 2s
        - ✅ No photo capture needed
        
        **How it works:**
        1. Camera streams continuously
        2. AI analyzes every 2 seconds
        3. Results overlay on video
        4. Save when you want
        
        **Best practices:**
        - Good lighting
        - Face camera directly
        - Natural expressions
        - Steady position
        """)
        
        # Show statistics
        if st.session_state.latest_live_analysis:
            st.markdown("#### 📈 Current Status")
            analysis = st.session_state.latest_live_analysis
            st.write(f"**Emotion**: {analysis['emotion'].capitalize()}")
            st.write(f"**Mood**: {analysis['mood'].capitalize()}")
            st.write(f"**Analyses**: {st.session_state.analysis_count}")
            st.write(f"**Last**: {analysis['timestamp'].strftime('%H:%M:%S')}")
        
        # Manual refresh button
        if st.button("🔄 Force Analysis Now", key="force_analysis"):
            st.session_state.last_analysis_time = 0
            st.session_state.analysis_count += 1
            st.rerun()
    
    return None, None, None, None

def quick_facial_mood_detection():
    """
    Simplified version for quick mood detection - takes a single photo
    """
    st.markdown("### 😊 Quick Mood Check")
    st.info("📸 Take a photo for instant mood analysis")
    
    camera_img = st.camera_input("Smile for the camera!", key="quick_mood_cam")
    
    if camera_img is not None:
        with st.spinner("Analyzing your expression..."):
            # Save image temporarily
            with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
                tmp_file.write(camera_img.getvalue())
                tmp_path = tmp_file.name
            
            try:
                # Convert for analysis
                img = cv2.imread(tmp_path)
                emotion, scores, region = analyze_facial_expression(img)
                
                if emotion:
                    mood = map_emotion_to_mood(emotion)
                    
                    # Display result with emoji
                    mood_emojis = {
                        'happy': '😊',
                        'sad': '😔', 
                        'neutral': '😐'
                    }
                    
                    # Create result display
                    result_col1, result_col2 = st.columns([1, 2])
                    
                    with result_col1:
                        # Draw analysis on image if region available
                        if region and 'x' in region:
                            img_with_overlay = draw_emotion_on_frame(img.copy(), emotion, scores, region)
                            result_img = Image.fromarray(cv2.cvtColor(img_with_overlay, cv2.COLOR_BGR2RGB))
                            st.image(result_img, caption="Analyzed Photo", use_container_width=True)
                        else:
                            st.image(camera_img, caption="Your Photo", use_container_width=True)
                    
                    with result_col2:
                        st.success(f"**Detected Mood**: {mood_emojis.get(mood, '😊')} {mood.capitalize()}")
                        st.write(f"**Dominant Emotion**: {emotion.capitalize()}")
                        
                        # Show top 3 emotions
                        top_emotions = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:3]
                        st.write("**Top Emotions:**")
                        for emote, score in top_emotions:
                            st.progress(score/100, text=f"{emote.capitalize()}: {score:.1f}%")
                    
                    # Quick save option
                    if st.button("💾 Save This Analysis", key="quick_save"):
                        if save_facial_analysis_data(st.session_state.username, mood, emotion, scores):
                            st.success("Analysis saved!")
                        os.unlink(tmp_path)
                        return mood, emotion, scores, camera_img.getvalue()
                    
                    os.unlink(tmp_path)
                    return mood, emotion, scores, camera_img.getvalue()
                else:
                    st.error("No face detected. Please try again with a clear photo of your face.")
                    os.unlink(tmp_path)
                    
            except Exception as e:
                st.error(f"Analysis failed: {str(e)}")
                if os.path.exists(tmp_path):
                    os.unlink(tmp_path)
    
    return None, None, None, None

def save_facial_analysis_data(username, mood, emotion, scores, image_data=None):
    """
    Save facial analysis results to user's data file
    """
    try:
        user_data_file = f"user_{username}_facial_data.csv"
        
        new_entry = {
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "detected_mood": mood,
            "dominant_emotion": emotion,
            "emotion_scores": str(scores),
            "happy_score": scores.get('happy', 0),
            "sad_score": scores.get('sad', 0),
            "angry_score": scores.get('angry', 0),
            "surprise_score": scores.get('surprise', 0),
            "fear_score": scores.get('fear', 0),
            "disgust_score": scores.get('disgust', 0),
            "neutral_score": scores.get('neutral', 0)
        }
        
        new_entry_df = pd.DataFrame([new_entry])
        
        try:
            existing_data = pd.read_csv(user_data_file)
            updated_data = pd.concat([existing_data, new_entry_df], ignore_index=True)
        except FileNotFoundError:
            updated_data = new_entry_df
        
        updated_data.to_csv(user_data_file, index=False)
        return True
        
    except Exception as e:
        st.error(f"Error saving facial data: {str(e)}")
        return False

def load_facial_analysis_history(username):
    """
    Load user's facial analysis history
    """
    try:
        user_data_file = f"user_{username}_facial_data.csv"
        df = pd.read_csv(user_data_file)
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        return df
    except FileNotFoundError:
        return pd.DataFrame()

def show_facial_analysis_history(username):
    """
    Display historical facial analysis data
    """
    df = load_facial_analysis_history(username)
    
    if not df.empty:
        st.markdown("### 📊 Facial Analysis History")
        
        # Summary statistics
        col1, col2, col3 = st.columns(3)
        with col1:
            st.metric("Total Analyses", len(df))
        with col2:
            most_common_mood = df['detected_mood'].mode()[0] if not df['detected_mood'].mode().empty else "N/A"
            st.metric("Most Common Mood", most_common_mood)
        with col3:
            avg_neutral = df['neutral_score'].mean()
            st.metric("Avg Neutral Score", f"{avg_neutral:.1f}%")
        
        # Mood trend over time
        st.markdown("#### Mood Trends")
        mood_counts = df.groupby([df['timestamp'].dt.date, 'detected_mood']).size().unstack(fill_value=0)
        
        if not mood_counts.empty:
            st.line_chart(mood_counts)
        
        # Recent analyses
        st.markdown("#### Recent Analyses")
        recent_data = df.tail(5)[['timestamp', 'detected_mood', 'dominant_emotion']]
        st.dataframe(recent_data, use_container_width=True)
        
    else:
        st.info("No facial analysis data yet. Capture your first analysis above!")

# Legacy function for compatibility
def capture_and_analyze_face():
    """
    Legacy function for compatibility - uses the new live analysis
    """
    return true_live_facial_analysis()