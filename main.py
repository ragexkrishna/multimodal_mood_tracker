import streamlit as st
import matplotlib.pyplot as plt
from wordcloud import WordCloud
import pandas as pd
from datetime import datetime, timedelta
import plotly.express as px
import plotly.graph_objects as go
from streamlit_tags import st_tags

# Import backend and auth functions
from login import save_entry, load_data, save_facial_analysis_data, show_facial_analysis_history
from login import show_auth_page, logout, user_manager
from chatbot import mental_health_chatbot, mental_health_tips
from facial_analysis import true_live_facial_analysis, quick_facial_mood_detection, show_facial_analysis_history
from voice import voice_mood_analysis, show_voice_analysis_history

# Import backend mood detection and fusion functions
from backend import detect_mood, integrate_mood_sources, integrate_all_moods
from alerts import analyze_mood_patterns, show_alerts_sidebar, show_alerts_page
from styles import get_dynamic_styles
from therapist_finder import show_therapist_finder

# Page configuration
st.set_page_config(
    page_title="Mood Tracker", 
    page_icon="😊", 
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for styling
st.markdown(get_dynamic_styles("calm"), unsafe_allow_html=True)

# Initialize session state
if 'authenticated' not in st.session_state:
    st.session_state.authenticated = False
if 'username' not in st.session_state:
    st.session_state.username = None
if 'user_id' not in st.session_state:
    st.session_state.user_id = None
if 'show_register' not in st.session_state:
    st.session_state.show_register = False
if 'quick_mood' not in st.session_state:
    st.session_state.quick_mood = None
if 'last_facial_analysis' not in st.session_state:
    st.session_state.last_facial_analysis = None
if 'last_voice_analysis' not in st.session_state:
    st.session_state.last_voice_analysis = None

# Show authentication page if not logged in
if not st.session_state.authenticated:
    show_auth_page()
    st.stop()

# Main application (only shown if authenticated)
# Sidebar for navigation and settings
with st.sidebar:
    st.markdown("""
    <div style="text-align:center; padding: 10px 0 20px 0;">
        <div style="font-size: 3.5rem; margin-bottom: 8px;">🧠</div>
        <h1 style="font-size: 2.4rem; font-weight: 800; margin: 0;
                   background: linear-gradient(135deg, #a78bfa, #38bdf8);
                   -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                   background-clip: text; line-height: 1.2;">
            MindFul
        </h1>
        <p style="color: var(--text-muted, rgba(255,255,255,0.7)); font-size: 0.95rem; margin: 6px 0 0 0; font-style: italic;">
            Your own mood tracking buddy
        </p>
    </div>
    """, unsafe_allow_html=True)
    st.markdown(f"<h3 style='text-align: center; color: var(--text-main); font-weight: 500; font-size: 1.3rem; margin-top: 10px;'>🌙 Welcome, {st.session_state.username}!</h3>", unsafe_allow_html=True)
    st.markdown("---")
    
    # Logout button
    if st.button("🚪 Logout", use_container_width=True):
        logout()
    
    st.subheader("Navigation")
    st.info("Use the tabs above to navigate between different features")
    
    st.subheader("Quick Actions")
    if st.button("😊 Quick Mood Check", use_container_width=True):
        st.session_state.quick_check = True
        st.rerun()
    
    if st.button("📝 New Journal Entry", use_container_width=True):
        st.session_state.focus_tab = "New Entry"
        st.rerun()
    
    st.markdown("---")
    st.subheader("Statistics")
    
    # Load user data for sidebar stats
    df = load_data(st.session_state.username)
    
    # Compute alerts from historical data
    alerts = analyze_mood_patterns(df)
    
    st.subheader("🔔 Alerts")
    show_alerts_sidebar(alerts)
    
    st.subheader("Statistics")
    
    if not df.empty:
        total_entries = len(df)
        mood_counts = df['Mood'].value_counts()
        most_common_mood = mood_counts.index[0] if not mood_counts.empty else "No data"
        
        # Calculate mood distribution for the chart
        mood_distribution = df['Mood'].value_counts()
        
        st.metric("📊 Total Entries", total_entries)
        st.metric("🎯 Common Mood", most_common_mood.capitalize())
        
        # Mini mood distribution chart
        if len(mood_distribution) > 0:
            import plotly.express as px
            fig = px.pie(values=mood_distribution.values, 
                        names=mood_distribution.index,
                        hole=0.4,
                        color_discrete_sequence=px.colors.qualitative.Pastel)
            fig.update_layout(
                showlegend=False, 
                margin=dict(t=10, b=10, l=10, r=10),
                paper_bgcolor='rgba(0,0,0,0)',
                plot_bgcolor='rgba(0,0,0,0)'
            )
            st.plotly_chart(fig, use_container_width=True)
    else:
        st.info("No entries yet. Start by creating your first journal entry!")

    
    st.markdown("---")
    st.caption("Made with ❤️ for mental wellness")

# Create tabs for better organization
tab1, tab2, tab3, tab4, tab5, tab6, tab7, tab8 = st.tabs([
    "📝 Journal", "😊 Quick Mood", "📊 Insights",
    "📅 Timeline", "💬 MindfulMate", "🎤 Voice", "🔔 Alerts", "🏥 Find Help"
])


with tab1:
    st.markdown('<h2 style="text-align:center; margin-bottom: 20px;">What\'s on your mind? 💭</h2>', unsafe_allow_html=True)
    
    # Check if coming from quick mood check
    if st.session_state.get('quick_mood'):
        st.markdown(f'<div style="background: rgba(16, 185, 129, 0.2); padding: 15px; border-radius: 15px; text-align: center; margin-bottom: 15px; border: 1px solid rgba(16, 185, 129, 0.4);">🎯 Quick mood detected: <strong>{st.session_state.quick_mood.capitalize()}</strong></div>', unsafe_allow_html=True)
        if st.button("Use this mood for journal entry", use_container_width=True):
            preset_mood = st.session_state.quick_mood
            st.session_state.quick_mood = None
        else:
            preset_mood = None
    else:
        preset_mood = None
    
    # Check if we have recent facial analysis data
    if st.session_state.get('last_facial_analysis'):
        analysis = st.session_state.last_facial_analysis
        st.markdown(f'''
        <div class="glass-card" style="border-left: 4px solid var(--accent);">
            <h4 style="margin-top:0;">🎥 Recent Live Analysis</h4>
            <p><strong>Detected Emotion:</strong> {analysis['emotion'].capitalize()}</p>
            <p><strong>Suggested Mood:</strong> {analysis['mood'].capitalize()}</p>
            <p style="font-size: 0.8rem; opacity: 0.7;">Time: {analysis['timestamp'].strftime('%H:%M:%S')}</p>
        </div>
        ''', unsafe_allow_html=True)
        
        col_fa_a, col_fa_b = st.columns(2)
        with col_fa_a:
            if st.button("💾 Use Live Analysis", key="use_face_btn", use_container_width=True):
                use_live_analysis = True
                facial_emotion = analysis['emotion']
                facial_mood = analysis['mood']
                emotion_scores = analysis['scores']
            else:
                use_live_analysis = False
                facial_emotion = None
                facial_mood = None
                emotion_scores = None
        with col_fa_b:
            if st.button("❌ Discard", key="discard_face_btn", use_container_width=True):
                st.session_state.last_facial_analysis = None
                st.rerun()
    else:
        use_live_analysis = False
        facial_emotion = None
        facial_mood = None
        emotion_scores = None
        
        analyze_face = st.checkbox("Include live facial expression analysis", help="Use your webcam to detect emotion while writing")
        
        if analyze_face:
            f_emotion, f_mood, e_scores, _ = true_live_facial_analysis()
            if f_emotion:
                facial_emotion = f_emotion
                facial_mood = f_mood
                emotion_scores = e_scores
    
    # Voice analysis section
    st.markdown('<h4 style="margin-top:0;">🎤 Voice Emotion Analysis</h4>', unsafe_allow_html=True)
    
    # Initialize voice variables with safe defaults
    voice_mood = None
    voice_emotion = None
    voice_confidence = None
    
    # Show recent voice analysis if available
    if st.session_state.get('last_voice_analysis'):
        v_analysis = st.session_state.last_voice_analysis
        st.markdown(f'''
        <div style="background: rgba(255,255,255,0.4); padding: 15px; border-radius: 15px; margin-bottom: 15px;">
            <p style="margin: 0;"><strong>Detected Emotion:</strong> {v_analysis['emotion'].capitalize()} &nbsp; | &nbsp; <strong>Mood:</strong> {v_analysis['mood'].capitalize()} &nbsp; | &nbsp; <strong>Confidence:</strong> {v_analysis['confidence']:.1f}%</p>
        </div>
        ''', unsafe_allow_html=True)
        col_v1, col_v2 = st.columns(2)
        with col_v1:
            if st.button("✅ Use Voice Analysis", key="use_voice_btn", use_container_width=True):
                voice_mood = v_analysis['mood']
                voice_emotion = v_analysis['emotion']
                voice_confidence = v_analysis['confidence']
        with col_v2:
            if st.button("❌ Discard", key="discard_voice_btn", use_container_width=True):
                st.session_state.last_voice_analysis = None
                st.rerun()
    else:
        use_voice_analysis = st.checkbox("Include voice emotion analysis", value=False)
        
        if use_voice_analysis:
            v_mood, v_emotion, v_confidence, _ = voice_mood_analysis()
            if v_mood:
                voice_mood = v_mood
                voice_emotion = v_emotion
                voice_confidence = v_confidence
    
    # Journal text area
    journal_entry = st.text_area(
        label="Write your thoughts...",
        placeholder="How was your day? What's making you feel this way? I'm here to listen.",
        height=180,
        label_visibility="collapsed"
    )
    
    st.markdown("##### Add Context")
    col_t1, col_t2 = st.columns([2, 1])
    with col_t1:
        mood_tags = st_tags(
            label='',
            text='Press enter to add emotion tags',
            value=[],
            suggestions=['Anxious', 'Excited', 'Tired', 'Stressed', 'Peaceful', 'Angry', 'Productive'],
            maxtags=5,
            key='1'
        )
    with col_t2:
        st.markdown("<p style='font-size:0.9rem; margin-bottom:5px; font-weight:600;'>Emotional Intensity</p>", unsafe_allow_html=True)
        intensity = st.slider("Intensity", min_value=1, max_value=10, value=5, label_visibility="collapsed")
    
    # Controls
    st.markdown("<br>", unsafe_allow_html=True)
    col1, col2 = st.columns([1, 1])
    
    with col1:
        if st.button("💾 Save Journal Entry", type="primary", use_container_width=True):
            if journal_entry.strip():
                # Determine final mood using all available sources
                if preset_mood:
                    final_mood = preset_mood
                    mood_source = "Quick mood check"
                elif facial_mood and voice_mood:
                    text_mood = detect_mood(journal_entry)
                    final_mood = integrate_all_moods(text_mood, facial_mood, voice_mood)
                    mood_source = "Text + Facial + Voice"
                elif use_live_analysis and facial_mood:
                    text_mood = detect_mood(journal_entry)
                    final_mood = integrate_mood_sources(text_mood, facial_mood, voice_mood=voice_mood)
                    mood_source = "Text + Facial"
                elif facial_mood:
                    text_mood = detect_mood(journal_entry)
                    final_mood = integrate_mood_sources(text_mood, facial_mood)
                    mood_source = "Text + Facial"
                elif voice_mood:
                    text_mood = detect_mood(journal_entry)
                    final_mood = integrate_all_moods(text_mood, None, voice_mood)
                    mood_source = "Text + Voice"
                else:
                    final_mood = detect_mood(journal_entry)
                    mood_source = "Text"
                
                # Save the journal entry
                success, message = save_entry(st.session_state.username, journal_entry, mood_tags, intensity, final_mood)
                
                if success:
                    if facial_emotion and emotion_scores:
                        save_facial_analysis_data(st.session_state.username, final_mood, facial_emotion, emotion_scores)
                    if voice_emotion:
                        from login import save_voice_analysis_data
                        save_voice_analysis_data(st.session_state.username, final_mood, voice_emotion, voice_confidence)
                    
                    st.success(f"✅ Saved! Mood logged: **{final_mood.capitalize()}** via {mood_source}")
                    st.balloons()
                    
                    st.session_state.quick_mood = None
                    st.session_state.last_facial_analysis = None
                    st.session_state.last_voice_analysis = None
                else:
                    st.error(f"❌ {message}")
                    
            else:
                st.warning("Please write at least a few words in your journal.")

    with col2:
        if st.button("❌ Clear Form", use_container_width=True):
            st.session_state.quick_mood = None
            st.session_state.last_facial_analysis = None
            st.session_state.last_voice_analysis = None
            st.rerun()


with tab2:
    st.markdown('<h2>Quick Mood Scan</h2>', unsafe_allow_html=True)
    st.write("Let the AI see how you're feeling.")
    
    emotion, mapped_mood, all_scores, _ = quick_facial_mood_detection()
    
    if emotion:
        emotion_emoji = {"happy": "😊", "sad": "😔", "neutral": "😐", "angry": "😠", "surprise": "😲", "fear": "😨", "disgust": "🤢"}.get(mapped_mood, "🤔")
        
        st.markdown(f'''
        <div style="margin-top: 40px; margin-bottom: 40px;">
            <div class="glow-orb">{emotion_emoji}</div>
            <h3 style="margin-top: 20px; color: var(--accent);">You seem to be feeling <strong style="text-transform: capitalize;">{mapped_mood}</strong></h3>
            <p>Primary emotion detected: <strong>{emotion.capitalize()}</strong></p>
        </div>
        ''', unsafe_allow_html=True)
        
        col_q1, col_q2 = st.columns([1, 1])
        with col_q1:
            if st.button("📝 Log to Journal", use_container_width=True):
                st.session_state.quick_mood = mapped_mood
                st.session_state.focus_tab = "New Entry"
                st.rerun()
        with col_q2:
            if st.button("💾 Save Directly", use_container_width=True):
                success, msg = save_entry(st.session_state.username, "Quick mood check via facial analysis", ["quick-check"], 5, mapped_mood)
                if success:
                    save_facial_analysis_data(st.session_state.username, mapped_mood, emotion, all_scores)
                    st.success("✅ Saved to history!")
                    st.balloons()
                else:
                    st.error("Failed to save.")


with tab3:
    st.markdown('<h2 style="margin-top:0;">📊 Visual Insights</h2>', unsafe_allow_html=True)
    st.write("Understand your emotional journey through data.")
    
    df = load_data(st.session_state.username)
    if not df.empty:
        # ✅ Ensure Date column is datetime
        if 'Date' in df.columns:
            df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
            df = df.dropna(subset=['Date'])
        
        col1, col2 = st.columns(2)
        
        with col1:
            st.markdown("### Mood Distribution")
            mood_counts = df['Mood'].value_counts().reset_index()
            mood_counts.columns = ['Mood', 'Count']
            fig_pie = px.pie(mood_counts, values='Count', names='Mood', hole=0.4, 
                             color_discrete_sequence=px.colors.qualitative.Pastel)
            fig_pie.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color="white"))
            st.plotly_chart(fig_pie, use_container_width=True)
            
        with col2:
            st.markdown("### Mood Intensity Over Time")
            if 'Intensity' in df.columns:
                df_sorted = df.sort_values('Date')
                fig_line = px.line(df_sorted, x='Date', y='Intensity', color='Mood', markers=True)
                fig_line.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color="white"))
                st.plotly_chart(fig_line, use_container_width=True)
            else:
                st.info("Intensity data not available.")
                
        st.markdown("---")
        col3, col4 = st.columns(2)
        
        with col3:
            st.markdown("### Topics (Word Cloud)")
            text = " ".join([str(entry) for entry in df['Entry'] if pd.notna(entry)])
            if len(text.strip()) > 10:
                try:
                    wordcloud = WordCloud(width=800, height=400, background_color=None, mode='RGBA', colormap='Blues').generate(text)
                    fig_wc, ax = plt.subplots(figsize=(10, 5))
                    ax.imshow(wordcloud, interpolation='bilinear')
                    ax.axis('off')
                    fig_wc.patch.set_alpha(0)
                    st.pyplot(fig_wc)
                except Exception as e:
                    st.warning("Not enough distinct text for a wordcloud yet.")
            else:
                st.info("Write more detailed journal entries to generate a word cloud!")
                
        with col4:
            st.markdown("### Frequent Emotion Tags")
            if 'Tags' in df.columns:
                all_tags = []
                for tags_list in df['Tags']:
                    if isinstance(tags_list, list):
                        all_tags.extend(tags_list)
                if all_tags:
                    tag_counts = pd.Series(all_tags).value_counts().head(10).reset_index()
                    tag_counts.columns = ['Tag', 'Frequency']
                    fig_bar = px.bar(tag_counts, x='Frequency', y='Tag', orientation='h', color='Tag', 
                                     color_discrete_sequence=px.colors.qualitative.Pastel)
                    fig_bar.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color="white"), showlegend=False)
                    st.plotly_chart(fig_bar, use_container_width=True)
                else:
                    st.info("No tags found yet.")
            else:
                st.info("Tag data not available.")
    else:
        st.info("No entries found yet. Write in your journal to unlock insights!")


with tab4:
    st.header("📅 Journal History")
    
    df = load_data(st.session_state.username)
    
    if not df.empty:
        # ✅ Ensure Date column is datetime
        if 'Date' in df.columns:
            df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
            df = df.dropna(subset=['Date'])
        else:
            st.error("⚠️ No Date column found in data.")
            st.stop()
        
        # ✅ Compute safe min/max dates
        min_date = df['Date'].min().date() if not df['Date'].empty else datetime.now().date()
        max_date = df['Date'].max().date() if not df['Date'].empty else datetime.now().date()
        
        # --- Date filter section ---
        st.subheader("🔍 Filter Entries")
        col1, col2, col3 = st.columns(3)
        
        with col1:
            start_date = st.date_input(
                "Start Date",
                value=min_date,
                min_value=min_date,
                max_value=max_date
            )
        
        with col2:
            end_date = st.date_input(
                "End Date",
                value=max_date,
                min_value=min_date,
                max_value=max_date
            )
        
        with col3:
            moods = st.multiselect(
                "Filter by Mood", 
                options=df['Mood'].unique(), 
                default=df['Mood'].unique()
            )
        
        # ✅ Filter data safely
        filtered_df = df[
            (df['Date'].dt.date >= start_date) &
            (df['Date'].dt.date <= end_date) &
            (df['Mood'].isin(moods))
        ]
        
        # --- Display entries ---
        st.subheader(f"📖 Entries ({len(filtered_df)} found)")
        
        if not filtered_df.empty:
            for _, row in filtered_df.iterrows():
                # Styling individual journal entries as mini glass cards inside the expander
                title = f"{row['Date'].strftime('%d %b %Y, %H:%M')} &mdash; <strong>{row['Mood'].capitalize()}</strong>"
                if 'Intensity' in row and pd.notna(row['Intensity']):
                    title += f" (Intensity: {row['Intensity']}/10)"
                
                with st.expander(title, expanded=False):
                    st.markdown(f"<div style='padding: 10px; line-height: 1.6;'>{row['Entry']}</div>", unsafe_allow_html=True)
                    
                    if 'Tags' in row and row['Tags'] and len(row['Tags']) > 0:
                        tag_str = "".join([f"<span class='glass-pill' style='font-size:0.8rem; padding:4px 10px; margin-right:5px; margin-top:10px;'>{t}</span>" for t in row['Tags']])
                        st.markdown(tag_str, unsafe_allow_html=True)
            
            # --- Export option ---
            st.markdown("<br>", unsafe_allow_html=True)
            st.markdown("### 💾 Export Data")
            if st.button("Export Filtered Data to CSV"):
                csv = filtered_df.to_csv(index=False)
                st.download_button(
                    label="Download CSV",
                    data=csv,
                    file_name=f"mood_journal_export_{datetime.now().strftime('%Y%m%d')}.csv",
                    mime="text/csv"
                )
        else:
            st.info("No entries match your filters.")
    else:
        st.info("No journal entries found yet. Start by writing your first entry!")

with tab5:
    st.markdown('<h2 style="margin-top:0;">💬 MindfulMate</h2>', unsafe_allow_html=True)
    st.write("Your personal AI emotional companion. I'm here to listen.")
    
    # Try to get API key from secrets or session state
    api_key = None
    try:
        if "GEMINI_API_KEY" in st.secrets:
            api_key = st.secrets["GEMINI_API_KEY"]
    except:
        pass
    
    if not api_key and 'gemini_api_key' in st.session_state:
        api_key = st.session_state.gemini_api_key
    
    # Option to use chatbot or view resources
    option = st.radio(
        "Choose what you need:", 
        ["Chat with MindfulMate", "Mental Health Resources"], 
        horizontal=True,
        label_visibility="collapsed"
    )
    
    st.markdown("<br>", unsafe_allow_html=True)
    
    if option == "Chat with MindfulMate":
        # API key input for users who want to use Gemini
        if not api_key:
            st.info("💡 For enhanced AI responses, add your Gemini API key (optional)")
            api_key_input = st.text_input("Enter your Gemini API key:", type="password", key="gemini_key_input")
            if api_key_input:
                st.session_state.gemini_api_key = api_key_input
                st.success("Gemini API key added for this session!")
                st.rerun()
        
        mental_health_chatbot(api_key)
    else:
        mental_health_tips()

with tab6:
    st.markdown('<h2 style="margin-top:0;">🎤 Voice Emotion Hub</h2>', unsafe_allow_html=True)
    st.write("Detect your mood through your voice — speak naturally and let AI do the rest.")
    
    voice_option = st.radio(
        "Choose mode:",
        ["🎙️ Record & Analyze", "📊 View History"],
        horizontal=True,
        label_visibility="collapsed"
    )
    
    if voice_option == "🎙️ Record & Analyze":
        mood, emotion, confidence, all_probs = voice_mood_analysis()
        
        if mood:
            st.markdown("---")
            st.markdown("### 💡 What would you like to do with this result?")
            col_a, col_b = st.columns(2)
            with col_a:
                if st.button("📝 Use for Journal Entry", use_container_width=True):
                    st.session_state.last_voice_analysis = {
                        'emotion': emotion,
                        'mood': mood,
                        'confidence': confidence,
                        'all_probs': all_probs,
                        'timestamp': datetime.now()
                    }
                    st.success("✅ Voice analysis stored! Switch to the **📝 New Entry** tab — it will be pre-loaded.")
            with col_b:
                from login import save_voice_analysis_data
                if st.button("💾 Save to History Only", use_container_width=True):
                    if save_voice_analysis_data(st.session_state.username, mood, emotion, confidence):
                        st.success("✅ Saved to history!")
                    else:
                        st.error("❌ Failed to save.")
    
    else:
        show_voice_analysis_history(st.session_state.username)

with tab7:
    df_alerts = load_data(st.session_state.username)
    alerts_list = analyze_mood_patterns(df_alerts)
    show_alerts_page(alerts_list)

with tab8:
    show_therapist_finder()

# Footer
st.markdown("---")
st.markdown("""
<div style='text-align: center; color: var(--text-muted); font-size: 0.85rem;'>
    <p>Track your mood daily to better understand your emotional patterns and improve mental wellbeing.</p>
    <p>Remember: Your mental health matters. Seek professional help when needed. 💙</p>
</div>
""", unsafe_allow_html=True)

# Handle quick check redirect
if st.session_state.get('quick_check'):
    st.session_state.quick_check = False
    st.query_params = {"tab": "Mood Check"}
    st.rerun()

# Handle tab focus
if st.session_state.get('focus_tab'):
    focused_tab = st.session_state.focus_tab
    st.session_state.focus_tab = None
    if focused_tab == "New Entry":
        st.query_params = {"tab": "New Entry"}
    st.rerun()