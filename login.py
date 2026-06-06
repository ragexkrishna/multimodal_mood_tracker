import streamlit as st
import sqlite3
import hashlib
import secrets
import pandas as pd
import json
from datetime import datetime

class UserDatabase:
    def __init__(self, db_name="mood_system.db"):
        self.db_name = db_name
        self.init_database()
    
    def init_database(self):
        """Initialize database with required tables"""
        conn = sqlite3.connect(self.db_name)
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                is_active BOOLEAN DEFAULT 1
            )
        ''')
        
        # Mood entries table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS mood_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                mood TEXT NOT NULL,
                intensity INTEGER CHECK(intensity >= 1 AND intensity <= 10),
                notes TEXT,
                tags TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # User preferences table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_preferences (
                user_id INTEGER PRIMARY KEY,
                theme TEXT DEFAULT 'light',
                notifications_enabled BOOLEAN DEFAULT 1,
                daily_reminder TIME DEFAULT '20:00',
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Facial analysis history table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS facial_analysis (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                mood TEXT NOT NULL,
                emotion TEXT NOT NULL,
                emotion_scores TEXT,
                image_data BLOB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Voice analysis history table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS voice_analysis (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                mood TEXT NOT NULL,
                emotion TEXT NOT NULL,
                confidence REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        conn.commit()
        conn.close()

class UserManager:
    def __init__(self, db_name="mood_system.db"):
        self.db = UserDatabase(db_name)
    
    def hash_password(self, password, salt=None):
        """Hash password with salt"""
        if salt is None:
            salt = secrets.token_hex(16)
        password_hash = hashlib.pbkdf2_hmac(
            'sha256',
            password.encode('utf-8'),
            salt.encode('utf-8'),
            100000  # Number of iterations
        )
        return salt, password_hash.hex()
    
    def verify_password(self, password, salt, stored_hash):
        """Verify password against stored hash"""
        _, computed_hash = self.hash_password(password, salt)
        return computed_hash == stored_hash
    
    def register_user(self, username, email, password, name=None):
        """Register a new user"""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            
            # Check if user already exists
            cursor.execute("SELECT id FROM users WHERE username = ? OR email = ?", 
                         (username, email))
            if cursor.fetchone():
                return False, "Username or email already exists"
            
            # Hash password
            salt, password_hash = self.hash_password(password)
            
            # Insert new user
            cursor.execute('''
                INSERT INTO users (username, email, password_hash, salt)
                VALUES (?, ?, ?, ?)
            ''', (username, email, password_hash, salt))
            
            # Create default preferences
            user_id = cursor.lastrowid
            cursor.execute('''
                INSERT INTO user_preferences (user_id)
                VALUES (?)
            ''', (user_id,))
            
            conn.commit()
            return True, "User registered successfully"
            
        except sqlite3.Error as e:
            return False, f"Database error: {str(e)}"
        finally:
            conn.close()
    
    def login_user(self, username, password):
        """Authenticate user"""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT id, username, password_hash, salt, is_active 
                FROM users WHERE username = ?
            ''', (username,))
            
            user_data = cursor.fetchone()
            
            if not user_data:
                return False, "User not found", None
            
            user_id, username, stored_hash, salt, is_active = user_data
            
            if not is_active:
                return False, "Account is deactivated", None
            
            if self.verify_password(password, salt, stored_hash):
                return True, "Login successful", user_id
            else:
                return False, "Invalid password", None
                
        except sqlite3.Error as e:
            return False, f"Database error: {str(e)}", None
        finally:
            conn.close()
    
    def save_mood_entry(self, user_id, journal_entry, mood_tags, intensity, mood):
        """Save mood entry to database"""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            
            # Convert tags list to string
            tags_str = ",".join(mood_tags) if mood_tags else ""
            
            cursor.execute('''
                INSERT INTO mood_entries (user_id, mood, intensity, notes, tags)
                VALUES (?, ?, ?, ?, ?)
            ''', (user_id, mood, intensity, journal_entry, tags_str))
            
            conn.commit()
            return True, "Mood entry saved successfully"
            
        except sqlite3.Error as e:
            return False, f"Database error: {str(e)}"
        finally:
            conn.close()
    
    def load_user_data(self, user_id):
        """Load user's mood entries"""
        try:
            conn = sqlite3.connect(self.db.db_name)
            
            # Load mood entries
            query = '''
                SELECT 
                    datetime(created_at) as Date,
                    mood as Mood,
                    intensity as Intensity,
                    notes as Entry,
                    tags as Tags
                FROM mood_entries 
                WHERE user_id = ?
                ORDER BY created_at DESC
            '''
            
            df = pd.read_sql_query(query, conn, params=(user_id,))
            
            # Convert tags string back to list
            if not df.empty and 'Tags' in df.columns:
                df['Tags'] = df['Tags'].apply(lambda x: x.split(',') if x else [])
            
            return df
            
        except sqlite3.Error as e:
            st.error(f"Database error: {str(e)}")
            return pd.DataFrame()
        finally:
            conn.close()
    
    def save_facial_analysis(self, user_id, mood, emotion, emotion_scores, image_data=None):
        """Save facial analysis data"""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            
            # Convert emotion scores to string
            scores_str = json.dumps(emotion_scores) if emotion_scores else "{}"
            
            cursor.execute('''
                INSERT INTO facial_analysis (user_id, mood, emotion, emotion_scores, image_data)
                VALUES (?, ?, ?, ?, ?)
            ''', (user_id, mood, emotion, scores_str, image_data))
            
            conn.commit()
            return True, "Facial analysis saved successfully"
            
        except sqlite3.Error as e:
            return False, f"Database error: {str(e)}"
        finally:
            conn.close()
    
    def get_facial_analysis_history(self, user_id, limit=20):
        """Get user's facial analysis history"""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT mood, emotion, emotion_scores, created_at
                FROM facial_analysis
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT ?
            ''', (user_id, limit))
            
            return cursor.fetchall()
            
        except sqlite3.Error as e:
            st.error(f"Database error: {str(e)}")
            return []
        finally:
            conn.close()

    def save_voice_analysis(self, user_id, mood, emotion, confidence=None):
        """Save voice analysis data to database."""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO voice_analysis (user_id, mood, emotion, confidence)
                VALUES (?, ?, ?, ?)
            ''', (user_id, mood, emotion, confidence))
            conn.commit()
            return True, "Voice analysis saved successfully"
        except sqlite3.Error as e:
            return False, f"Database error: {str(e)}"
        finally:
            conn.close()

    def get_voice_analysis_history(self, user_id, limit=20):
        """Get user's voice analysis history."""
        try:
            conn = sqlite3.connect(self.db.db_name)
            cursor = conn.cursor()
            cursor.execute('''
                SELECT mood, emotion, confidence, created_at
                FROM voice_analysis
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT ?
            ''', (user_id, limit))
            return cursor.fetchall()
        except sqlite3.Error as e:
            st.error(f"Database error: {str(e)}")
            return []
        finally:
            conn.close()

# Initialize user manager
user_manager = UserManager()

# ----------------- Forms -----------------
def show_login_form():
    st.markdown('<div class="floating-shape-1"></div><div class="floating-shape-2"></div>', unsafe_allow_html=True)
    # App branding
    st.markdown("""
    <div style="text-align:center; padding: 40px 0 10px 0;">
        <div style="font-size: 3.5rem; margin-bottom: 8px;">🧠</div>
        <h1 style="font-size: 2.4rem; font-weight: 800; margin: 0;
                   background: linear-gradient(135deg, #a78bfa, #38bdf8);
                   -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                   background-clip: text;">
            MindFul
        </h1>
        <p style="color: rgba(255,255,255,0.6); font-size: 0.95rem; margin: 6px 0 0 0; font-style: italic;">
            Your own mood tracking buddy
        </p>
    </div>
    """, unsafe_allow_html=True)
    st.markdown('<div class="glass-card login-container" style="max-width: 450px; margin: 20px auto;">', unsafe_allow_html=True)
    st.markdown('<center><h2 style="color: var(--text-main); margin-bottom: 30px;">Welcome Back ✨</h2></center>', unsafe_allow_html=True)
    
    
    with st.form("login_form"):
        username = st.text_input("👤 Username", placeholder="Enter your username")
        password = st.text_input("🔒 Password", type="password", placeholder="Enter your password")
        submit = st.form_submit_button("🚀 Login", use_container_width=True)
        
        if submit:
            if username and password:
                with st.spinner("Authenticating..."):
                    success, message, user_id = user_manager.login_user(username, password)
                    if success:
                        st.session_state.authenticated = True
                        st.session_state.username = username
                        st.session_state.user_id = user_id
                        st.success("✅ Login successful!")
                        st.rerun()
                    else:
                        st.error(f"❌ {message}")
            else:
                st.warning("⚠️ Please enter both username and password")
    
    st.markdown('<p style="text-align:center;margin-top:20px;color:#666;">Don\'t have an account?</p>', unsafe_allow_html=True)
    if st.button("📝 Register here", use_container_width=True):
        st.session_state.show_register = True
        st.rerun()
    
    st.markdown('</div>', unsafe_allow_html=True)

def show_register_form():
    st.markdown('<div class="floating-shape-1"></div><div class="floating-shape-2"></div>', unsafe_allow_html=True)
    # App branding
    st.markdown("""
    <div style="text-align:center; padding: 30px 0 10px 0;">
        <div style="font-size: 3rem; margin-bottom: 8px;">🧠</div>
        <h1 style="font-size: 2.2rem; font-weight: 800; margin: 0;
                   background: linear-gradient(135deg, #a78bfa, #38bdf8);
                   -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                   background-clip: text;">
            MindFul
        </h1>
        <p style="color: rgba(255,255,255,0.6); font-size: 0.9rem; margin: 6px 0 0 0; font-style: italic;">
            Your own mood tracking buddy
        </p>
    </div>
    """, unsafe_allow_html=True)
    st.markdown('<div class="glass-card login-container" style="max-width: 450px; margin: 10px auto;">', unsafe_allow_html=True)
    st.markdown('<center><h2 style="color: var(--text-main); margin-bottom: 30px;">Join Us 🌟</h2></center>', unsafe_allow_html=True)
    
    with st.form("register_form"):
        username = st.text_input("👤 Username", placeholder="Choose a username")
        email = st.text_input("📧 Email", placeholder="Enter your email")
        password = st.text_input("🔒 Password", type="password", placeholder="Create a password")
        confirm_password = st.text_input("🔒 Confirm Password", type="password", placeholder="Confirm your password")
        submit = st.form_submit_button("🚀 Create Account", use_container_width=True)
        
        if submit:
            if not all([username, email, password, confirm_password]):
                st.warning("⚠️ Please fill in all fields")
            elif len(password) < 6:
                st.error("❌ Password must be at least 6 characters long")
            elif password != confirm_password:
                st.error("❌ Passwords do not match")
            else:
                with st.spinner("Creating your account..."):
                    success, message = user_manager.register_user(username, email, password)
                    if success:
                        st.success("✅ Registration successful! Please login.")
                        st.session_state.show_register = False
                        st.rerun()
                    else:
                        st.error(f"❌ {message}")
    
    st.markdown('<p style="text-align:center;margin-top:20px;color:#666;">Already have an account?</p>', unsafe_allow_html=True)
    if st.button("🔐 Login here", use_container_width=True):
        st.session_state.show_register = False
        st.rerun()
    
    st.markdown('</div>', unsafe_allow_html=True)

# ----------------- Page Control -----------------
def show_auth_page():
    # Inject neutral theme for the login page
    try:
        from styles import get_dynamic_styles
        st.markdown(get_dynamic_styles("calm"), unsafe_allow_html=True)
    except:
        pass

    # Initialize session state variables
    if 'authenticated' not in st.session_state:
        st.session_state.authenticated = False
    if 'username' not in st.session_state:
        st.session_state.username = None
    if 'user_id' not in st.session_state:
        st.session_state.user_id = None
    if 'show_register' not in st.session_state:
        st.session_state.show_register = False
    
    if st.session_state.show_register:
        show_register_form()
    else:
        show_login_form()

def logout():
    st.session_state.authenticated = False
    st.session_state.username = None
    st.session_state.user_id = None
    st.rerun()

# Export functions for main.py
def save_entry(username, journal_entry, mood_tags, intensity, mood):
    """Save mood entry - interface for main.py"""
    if 'user_id' in st.session_state:
        return user_manager.save_mood_entry(st.session_state.user_id, journal_entry, mood_tags, intensity, mood)
    return False, "User not authenticated"

def load_data(username):
    """Load user data - interface for main.py"""
    if 'user_id' in st.session_state:
        return user_manager.load_user_data(st.session_state.user_id)
    return pd.DataFrame()

def save_facial_analysis_data(username, mood, emotion, emotion_scores, image_data=None):
    """Save facial analysis data - interface for main.py"""
    if 'user_id' in st.session_state:
        return user_manager.save_facial_analysis(st.session_state.user_id, mood, emotion, emotion_scores, image_data)
    return False

def save_voice_analysis_data(username, mood, emotion, confidence=None):
    """Save voice analysis data - interface for voice.py and main.py"""
    if 'user_id' in st.session_state:
        success, _ = user_manager.save_voice_analysis(st.session_state.user_id, mood, emotion, confidence)
        return success
    return False

def show_facial_analysis_history(username):
    """Show facial analysis history - interface for main.py"""
    if 'user_id' in st.session_state:
        history = user_manager.get_facial_analysis_history(st.session_state.user_id)
        
        if not history:
            st.info("No facial analysis history found.")
            return
        
        st.subheader("📊 Analysis History")
        for mood, emotion, scores_str, created_at in history:
            with st.expander(f"{created_at} - {mood.capitalize()} ({emotion.capitalize()})"):
                col1, col2 = st.columns(2)
                with col1:
                    st.metric("Detected Mood", mood.capitalize())
                with col2:
                    st.metric("Primary Emotion", emotion.capitalize())
                
                if scores_str:
                    try:
                        scores = json.loads(scores_str)
                        if scores:
                            st.write("**Emotion Scores:**")
                            for emotion_name, score in scores.items():
                                st.write(f"{emotion_name.capitalize()}: {score:.1f}%")
                    except:
                        pass
    else:
        st.info("Please login to view history.")