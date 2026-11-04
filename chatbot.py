import logging
import random

try:
    import streamlit as st
    _HAS_STREAMLIT = True
except ImportError:
    _HAS_STREAMLIT = False

try:
    import google.generativeai as genai
    _HAS_GENAI = True
except ImportError:
    _HAS_GENAI = False

logger = logging.getLogger(__name__)

# ----------------- Mental Health System Prompt -----------------
MENTAL_HEALTH_ASSISTANT_PROMPT = """
You are MindfulMate, a compassionate mental health assistant. Your role is to:
1. Provide empathetic support and active listening
2. Offer evidence-based mental health tips and techniques
3. Guide users through simple coping strategies (breathing exercises, grounding techniques, etc.)
4. Suggest journaling prompts for self-reflection
5. Provide information about common mental health concerns
6. Recommend when to seek professional help
7. NEVER provide medical diagnoses or replace professional treatment

Always respond with warmth, validation, and practical suggestions. Keep responses conversational and focused on mental wellbeing. Be concise but caring.
"""

# ----------------- Fallback Responses -----------------
FALLBACK_RESPONSES = {
    "greeting": [
        "Hello! I'm MindfulMate, here to support you. How are you feeling today?",
        "Hi there! I'm glad you're here. What's on your mind today?",
        "Welcome! I'm here to listen and offer support. How can I help you today?"
    ],
    "feeling_down": [
        "I'm sorry to hear you're feeling down. Would you like to try a simple breathing exercise?",
        "Difficult emotions are natural. Writing in your journal may help. Want to try?",
        "Acknowledging how you feel can help. Would you like to talk more about it?"
    ],
    "anxiety": [
        "Try the 5-4-3-2-1 grounding technique: 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
        "Box breathing can help: inhale 4, hold 4, exhale 4, hold 4. Repeat several times.",
        "Bring attention to the present. What's one small thing you can do right now to care for yourself?"
    ],
    "mindfulness": [
        "Close your eyes and take three deep breaths. Notice the sensation of air entering and leaving your body.",
        "Focus on your senses: what are three things you can hear right now?",
        "Spend one minute noticing your thoughts without judgment, like clouds passing in the sky."
    ],
    "general_support": [
        "Remember that your feelings are valid, and it's okay to ask for help when you need it.",
        "I'm here to listen. Talking through things can bring clarity.",
        "It takes courage to reach out. What's one small step you could take today toward feeling better?"
    ],
    "default": [
        "Would you like to talk about what's been on your mind lately?",
        "How have you been practicing self-care recently?",
        "Writing in a journal can help process difficult emotions."
    ]
}

def get_fallback_response(user_message):
    """Return a fallback response when API is unavailable"""
    msg = user_message.lower()
    if any(w in msg for w in ["hello", "hi", "hey"]):
        return random.choice(FALLBACK_RESPONSES["greeting"])
    elif any(w in msg for w in ["sad", "down", "depressed", "hopeless", "unmotivated"]):
        return random.choice(FALLBACK_RESPONSES["feeling_down"])
    elif any(w in msg for w in ["anxious", "anxiety", "nervous", "worried", "panic", "stress"]):
        return random.choice(FALLBACK_RESPONSES["anxiety"])
    elif any(w in msg for w in ["mindful", "meditation", "present", "grounding"]):
        return random.choice(FALLBACK_RESPONSES["mindfulness"])
    else:
        return random.choice(FALLBACK_RESPONSES["default"])

# ----------------- Gemini API Chat -----------------
def get_chatbot_response(messages, api_key):
    """Get response from Gemini 2.5 Flash.

    Safe to call outside Streamlit (e.g., from FastAPI).
    Falls back to keyword-based responses when API key is absent or Gemini fails.
    """
    if not api_key or not _HAS_GENAI:
        if messages and messages[-1]["role"] == "user":
            return get_fallback_response(messages[-1]["content"])
        return "I'm here to support you. How are you feeling today?"

    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-2.5-flash")

        conversation_text = MENTAL_HEALTH_ASSISTANT_PROMPT + "\n\n"
        recent_msgs = messages[-8:] if len(messages) > 8 else messages
        for msg in recent_msgs:
            role = "User" if msg["role"] == "user" else "Assistant"
            conversation_text += f"{role}: {msg['content']}\n"
        conversation_text += "Assistant:"

        response = model.generate_content(
            conversation_text,
            generation_config=genai.types.GenerationConfig(
                max_output_tokens=500,
                temperature=0.7
            )
        )
        return response.text if response and response.text else "Sorry, I couldn't generate a response."

    except Exception as e:
        logger.warning("Gemini API error: %s", type(e).__name__)
        if messages and messages[-1]["role"] == "user":
            return get_fallback_response(messages[-1]["content"])
        return "I'm here to support you. How are you feeling today?"

# ----------------- Chatbot Interface -----------------
def mental_health_chatbot(api_key=None):
    if "chat_messages" not in st.session_state:
        st.session_state.chat_messages = []

    st.sidebar.markdown("### 🔑 Gemini API Key")
    if not api_key:
        manual_key = st.sidebar.text_input("Enter API Key:", type="password", key="manual_api")
        if manual_key:
            api_key = manual_key

    st.markdown("""
    <div class="glass-card" style='background: linear-gradient(135deg, #6b5ceb, #a29bfe); padding: 20px; border-radius: 10px; margin-bottom: 20px; animation-delay: 0.1s; animation-fill-mode: both;'>
        <h2 style='color: white; margin: 0;'>🧠 MindfulMate - Your Mental Health Assistant</h2>
        <p style='color: white; margin: 5px 0 0 0;'>I'm here to listen and provide support</p>
    </div>
    """, unsafe_allow_html=True)

    if not api_key:
        st.info("🔒 Using fallback responses. Add API key for AI-powered responses.")
    else:
        st.success("🤖 Gemini AI Enhanced Mode Active")

    # Quick buttons
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        if st.button("😔 Feeling Down"):
            st.session_state.chat_messages.append({"role": "user", "content": "I'm feeling really down today. Can you help?"})
            st.rerun()
    with col2:
        if st.button("😰 Anxiety Tips"):
            st.session_state.chat_messages.append({"role": "user", "content": "What are some quick techniques for anxiety?"})
            st.rerun()
    with col3:
        if st.button("🧘 Mindfulness"):
            st.session_state.chat_messages.append({"role": "user", "content": "Can you guide me through a mindfulness exercise?"})
            st.rerun()
    with col4:
        if st.button("📝 Journal Ideas"):
            st.session_state.chat_messages.append({"role": "user", "content": "Suggest some journal prompts for self-reflection"})
            st.rerun()

    # Display chat
    st.markdown('<div style="padding-bottom: 60px;">', unsafe_allow_html=True)
    for msg in st.session_state.chat_messages:
        if msg["role"] == "user":
            st.markdown(f"<div class='chat-bubble-user'>{msg['content']}</div>", unsafe_allow_html=True)
        else:
            st.markdown(f"<div class='chat-bubble-ai'>{msg['content']}</div>", unsafe_allow_html=True)
    st.markdown('</div>', unsafe_allow_html=True)


    # Chat input
    user_input = st.chat_input("Type your message here...")
    if user_input:
        st.session_state.chat_messages.append({"role": "user", "content": user_input})
        with st.spinner("MindfulMate is thinking..."):
            response = get_chatbot_response(st.session_state.chat_messages, api_key)
        st.session_state.chat_messages.append({"role": "assistant", "content": response})
        st.rerun()

    if st.button("Clear Conversation", type="secondary"):
        st.session_state.chat_messages = []
        st.rerun()

# ----------------- Mental Health Tips Sidebar -----------------
def mental_health_tips():
    st.sidebar.markdown("### 📚 Mental Health Resources")
    tabs = st.sidebar.tabs(["Quick Tips", "Coping Strategies", "Crisis Resources"])
    with tabs[0]:
        st.markdown("""
        **Daily Practices:**
        - Practice gratitude by listing 3 things you're thankful for
        - Take 5-min breathing breaks
        - Get outside for sunlight
        - Stay hydrated & eat well
        - Connect with someone you care about
        """)
    with tabs[1]:
        st.markdown("""
        **Coping Strategies:**
        - Deep breathing exercises
        - Progressive muscle relaxation
        - Mindfulness meditation
        - Cognitive reframing
        - Physical exercise
        """)
    with tabs[2]:
        st.markdown("""
        **Immediate Support:**
        - National Suicide Prevention Lifeline: **988**
        - Crisis Text Line: Text **HOME** to 741741
        - Emergency Services: **911**
        """)

# ----------------- Main App -----------------
def main():
    api_key = st.secrets.get("GEMINI_API_KEY", None)
    mental_health_chatbot(api_key)
    mental_health_tips()

if __name__ == "__main__":
    main()
