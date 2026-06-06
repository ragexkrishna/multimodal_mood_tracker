# Multimodal Mood Tracking System

## Overview

The Multimodal Mood Tracking System is an AI-powered mental wellness application that analyzes a user's emotional state using multiple data modalities, including facial expressions, voice signals, and conversational interactions. By combining information from different sources, the system provides a more comprehensive understanding of a user's mood and emotional well-being.

The platform aims to support mental health awareness by enabling users to track emotional patterns, receive mood-based insights, and access relevant support resources when needed.

---

## Features

### Facial Emotion Recognition

* Captures and analyzes facial expressions using computer vision techniques.
* Detects emotional states such as happiness, sadness, anger, surprise, fear, and neutrality.
* Provides real-time emotion assessment from facial data.

### Voice Emotion Analysis

* Processes speech recordings to identify emotional characteristics.
* Uses a trained machine learning model for emotion classification.
* Extracts relevant audio features for emotion prediction.

### Conversational Mood Analysis

* Includes an interactive chatbot interface.
* Analyzes user interactions and responses to gain additional emotional context.
* Supports user engagement and mood tracking.

### Mood Monitoring Dashboard

* Tracks emotional trends over time.
* Stores mood-related information for future analysis.
* Presents emotional insights in an easy-to-understand format.

### Alert System

* Monitors emotional indicators for concerning patterns.
* Generates alerts when predefined conditions are met.
* Supports proactive intervention and awareness.

### Therapist Support Module

* Provides therapist recommendations and support resources.
* Helps users access professional assistance when necessary.

### User Authentication

* Secure login and user management functionality.
* Personalized experience for individual users.

---

## System Architecture

The system follows a multimodal approach:

1. Facial images are processed using computer vision techniques.
2. Voice recordings are analyzed using machine learning-based emotion recognition.
3. User interactions with the chatbot provide additional emotional context.
4. Information from multiple modalities is combined to estimate the user's current emotional state.
5. Mood data is stored and visualized for long-term monitoring and analysis.

---

## Technology Stack

### Programming Language

* Python

### Frontend

* Streamlit

### Machine Learning & AI

* Scikit-learn
* NumPy
* Pandas

### Computer Vision

* OpenCV

### Audio Processing

* Librosa
* Speech feature extraction techniques

### Data Storage

* SQLite
* JSON-based user management

---

## Project Structure

```text
├── main.py
├── backend.py
├── chatbot.py
├── facial_analysis.py
├── voice.py
├── alerts.py
├── therapist_finder.py
├── login.py
├── styles.py
├── train_voice_model.py
├── users.json
└── .streamlit/
```

---

## Installation

### Clone the Repository

```bash
git clone https://github.com/ragexkrishna/multimodal_mood_tracker.git
cd multimodal_mood_tracker
```

### Create a Virtual Environment

```bash
python -m venv venv
```

### Activate the Environment

#### Windows

```bash
venv\Scripts\activate
```

#### macOS/Linux

```bash
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

---

## Running the Application

Launch the Streamlit application:

```bash
streamlit run main.py
```

The application will open in your browser automatically.

---

## Future Improvements

* Deep learning-based emotion recognition models
* Real-time webcam emotion tracking
* Mobile application integration
* Personalized mood recommendations
* Advanced analytics dashboard
* Cloud deployment and synchronization
* Integration with wearable health devices

---

## Disclaimer

This project is intended for educational and research purposes only. It is not a substitute for professional mental health diagnosis, treatment, or medical advice. Users experiencing mental health concerns should consult qualified healthcare professionals.

---

## Author

**Krishna Shah**

Artificial Intelligence & Machine Learning Student

GitHub: https://github.com/ragexkrishna
