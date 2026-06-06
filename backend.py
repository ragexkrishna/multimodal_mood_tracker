import pandas as pd
from datetime import datetime
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import ast
import json
import os

def detect_mood(text):
    analyzer = SentimentIntensityAnalyzer()
    compound_score = analyzer.polarity_scores(text)['compound']
    
    # Expanded keyword lists for better mood detection
    sad_keywords = ["sad", "unhappy", "depressed", "miserable", "hopeless", "anxious", 
                   "worried", "stressed", "tired", "exhausted", "drained", "numb", 
                   "lonely", "alone", "empty", "worthless", "guilty", "ashamed", 
                   "disappointed", "frustrated", "angry", "mad", "annoyed", "hurt"]
    
    happy_keywords = ["happy", "joy", "joyful", "excited", "enthusiastic", "optimistic", 
                     "great", "good", "wonderful", "awesome", "amazing", "bliss", 
                     "content", "peaceful", "calm", "relaxed", "grateful", "thankful", 
                     "appreciative", "proud", "confident", "energized", "refreshed"]
    
    text_lower = text.lower()
    
    # Count keyword matches for each category
    sad_count = sum(1 for kw in sad_keywords if kw in text_lower)
    happy_count = sum(1 for kw in happy_keywords if kw in text_lower)
    
    # Enhanced mood detection logic
    if sad_count > happy_count and sad_count >= 2:
        return "sad"
    elif happy_count > sad_count and happy_count >= 2:
        return "happy"
    elif compound_score >= 0.3:
        return "happy"
    elif compound_score <= -0.3:
        return "sad"
    else:
        return "neutral"

def save_entry(username, journal_entry, mood_tags=None, intensity=5, final_mood=None):
    """Save a journal entry. Uses final_mood if provided, otherwise detects from text."""
    mood = final_mood if final_mood else detect_mood(journal_entry)
    
    # Format tags as a string for CSV storage
    tags_str = json.dumps(mood_tags) if mood_tags else "[]"
    
    user_data_file = f"user_{username}_data.csv"
    
    new_entry = pd.DataFrame([{
        "Date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "Entry": journal_entry,
        "Mood": mood,
        "Tags": tags_str,
        "Intensity": intensity
    }])
    
    try:
        df_log = pd.read_csv(user_data_file)
        df_log = pd.concat([df_log, new_entry], ignore_index=True)
    except FileNotFoundError:
        df_log = new_entry
    
    df_log.to_csv(user_data_file, index=False)
    return True, "Journal entry saved successfully"

def load_data(username):
    user_data_file = f"user_{username}_data.csv"
    
    try:
        df = pd.read_csv(user_data_file)
        
        # Convert date strings to datetime objects
        df['Date'] = pd.to_datetime(df['Date'])
        
        # Parse tags if they exist in the dataframe
        if 'Tags' in df.columns:
            # Handle both string representation and actual lists
            def parse_tags(x):
                if isinstance(x, str) and x.startswith('['):
                    try:
                        return ast.literal_eval(x)
                    except:
                        return []
                elif isinstance(x, list):
                    return x
                else:
                    return []
            
            df['Tags'] = df['Tags'].apply(parse_tags)
        else:
            df['Tags'] = [[] for _ in range(len(df))]
            
        # Add intensity column if it doesn't exist (for backward compatibility)
        if 'Intensity' not in df.columns:
            df['Intensity'] = 5  # Default value
            
        return df
    except FileNotFoundError:
        # Return empty dataframe with all expected columns
        return pd.DataFrame(columns=["Date", "Entry", "Mood", "Tags", "Intensity"])
    
def integrate_mood_sources(text_mood, facial_mood, facial_confidence=0, voice_mood=None):
    """
    Integrate text-based and facial expression mood detection.
    Optionally also incorporates voice mood.
    """
    if voice_mood is not None:
        return integrate_all_moods(text_mood, facial_mood, voice_mood)
    
    if facial_mood is None:
        return text_mood
    
    if text_mood is None:
        return facial_mood
    
    # If both methods agree, use that mood
    if text_mood == facial_mood:
        return text_mood
    
    # If facial detection has high confidence, give it more weight
    if facial_confidence > 70:
        return facial_mood
    
    # Default to text analysis (usually more reliable)
    return text_mood


def integrate_all_moods(text_mood, facial_mood=None, voice_mood=None):
    """
    Weighted multimodal fusion of text, facial, and voice mood.
    Weights: text=0.4, facial=0.35, voice=0.25
    Uses majority vote after weighting.
    """
    mood_scores = {'happy': 0.0, 'sad': 0.0, 'neutral': 0.0}
    
    weights = {
        'text': 0.4,
        'facial': 0.35,
        'voice': 0.25,
    }
    
    if text_mood and text_mood in mood_scores:
        mood_scores[text_mood] += weights['text']
    
    if facial_mood and facial_mood in mood_scores:
        mood_scores[facial_mood] += weights['facial']
    
    if voice_mood and voice_mood in mood_scores:
        mood_scores[voice_mood] += weights['voice']
    
    # Return the mood with the highest combined score
    return max(mood_scores, key=mood_scores.get)

def detect_mood_with_fallback(text, facial_mood=None):
    """
    Enhanced mood detection that can incorporate facial analysis
    """
    text_mood = detect_mood(text)
    
    if facial_mood:
        return integrate_mood_sources(text_mood, facial_mood)
    
    return text_mood