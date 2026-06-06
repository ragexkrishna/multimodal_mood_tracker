"""
styles.py
Provides the dynamic CSS for the glassmorphism and emotion-driven UI.
"""

def get_dynamic_styles(mood: str = "neutral") -> str:
    """Returns the complete <style> block for the app based on the current mood."""
    
    # Define themes based on emotion
    # Palette format: (base_bg, bg_grad_1, bg_grad_2, bg_grad_3, text_color, glass_bg, glass_border, accent_color)
    themes = {
        "neutral": (
            "#020617", "#1E3A8A", "#064E3B", "#312E81", 
            "#F8FAFC", "rgba(15, 23, 42, 0.5)", "rgba(255, 255, 255, 0.08)", "#38BDF8"
        ),
        "calm": (
            "#022C22", "#0D9488", "#0369A1", "#0284C7", 
            "#F0FDFA", "rgba(2, 44, 34, 0.5)", "rgba(255, 255, 255, 0.08)", "#2DD4BF"
        ),
        "happy": (
            "#2A0B00", "#D97706", "#BE123C", "#EA580C", 
            "#FFFBEB", "rgba(20, 5, 0, 0.5)", "rgba(255, 255, 255, 0.08)", "#FBBF24"
        ),
        "reflective": (
            "#1A0B2E", "#7E22CE", "#4338CA", "#9333EA", 
            "#FAF5FF", "rgba(26, 11, 46, 0.5)", "rgba(255, 255, 255, 0.08)", "#C084FC"
        ),
        "stress": (
            "#2B0606", "#B91C1C", "#7F1D1D", "#DC2626", 
            "#FEF2F2", "rgba(43, 6, 6, 0.5)", "rgba(255, 255, 255, 0.08)", "#F87171"
        ),
        "sad": (
            "#0B0F19", "#1E3A8A", "#334155", "#0F172A", 
            "#E2E8F0", "rgba(11, 15, 25, 0.5)", "rgba(255, 255, 255, 0.08)", "#818CF8"
        )
    }

    # Map general states to specific themes if needed
    mood = mood.lower() if mood else "neutral"
    theme = themes.get(mood, themes["neutral"])
    base_bg, bg1, bg2, bg3, txt, glass, border, accent = theme

    css = f"""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;700&display=swap');

    :root {{
        --base-bg: {base_bg};
        --bg-grad-1: {bg1};
        --bg-grad-2: {bg2};
        --bg-grad-3: {bg3};
        --text-main: {txt};
        --text-muted: rgba(255, 255, 255, 0.7);
        --glass-bg: {glass};
        --glass-border: {border};
        --glass-border-hover: rgba(255, 255, 255, 0.2);
        --accent: {accent};
        --shadow: 0 16px 40px 0 rgba(0, 0, 0, 0.4);
        --radius: 20px;
    }}

    /* Global Body and Fonts */
    html, body, [class*="css"]  {{
        font-family: 'Outfit', sans-serif !important;
        color: var(--text-main) !important;
    }}

    /* Dynamic Animated Background */
    @keyframes gradientBG {{
        0% {{ background-position: 0% 50%; opacity: 0.8; }}
        50% {{ background-position: 100% 50%; opacity: 1; }}
        100% {{ background-position: 0% 50%; opacity: 0.8; }}
    }}

    .stApp {{
        background: radial-gradient(circle at 15% 50%, var(--bg-grad-1), transparent 45%),
                    radial-gradient(circle at 85% 30%, var(--bg-grad-2), transparent 45%),
                    radial-gradient(circle at 50% 80%, var(--bg-grad-3), transparent 45%),
                    var(--base-bg) !important;
        background-size: 150% 150% !important;
        animation: gradientBG 20s ease infinite !important;
        background-attachment: fixed !important;
        transition: background 2s ease-in-out;
    }}

    /* Hide Streamlit components that break immersion */
    header[data-testid="stHeader"] {{
        background: transparent !important;
        box-shadow: none !important;
    }}
    .stApp > header {{
        background-color: transparent !important;
    }}
    footer {{
        display: none !important;
    }}
    
    /* ---------------------------------------------------
       GLASSMORPHISM CORE UTILITIES & ANIMATIONS
       --------------------------------------------------- */
    @keyframes fadeInUp {{
        0% {{ opacity: 0; transform: translateY(20px); }}
        100% {{ opacity: 1; transform: translateY(0); }}
    }}
    
    @keyframes popIn {{
        0% {{ opacity: 0; transform: scale(0.95); }}
        100% {{ opacity: 1; transform: scale(1); }}
    }}

    .glass-card {{
        background: var(--glass-bg);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius);
        padding: 24px;
        box-shadow: var(--shadow);
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease;
        margin-bottom: 20px;
        animation: fadeInUp 0.6s ease-out forwards;
    }}
    
    .glass-card:hover {{
        transform: translateY(-5px) scale(1.02);
        box-shadow: 0 20px 45px -5px rgba(0, 0, 0, 0.5), 0 0 25px -5px var(--accent);
        border: 1px solid var(--glass-border-hover);
    }}

    .glass-pill {{
        background: var(--glass-bg);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid var(--glass-border);
        border-radius: 50px;
        padding: 6px 16px;
        display: inline-block;
        box-shadow: var(--shadow);
        font-size: 0.85rem;
        font-weight: 500;
        letter-spacing: 0.5px;
    }}

    /* ---------------------------------------------------
       STREAMLIT ELEMENT OVERRIDES
       --------------------------------------------------- */
    
    /* Buttons */
    .stButton > button {{
        background: var(--glass-bg) !important;
        backdrop-filter: blur(10px) !important;
        border: 1px solid var(--glass-border) !important;
        border-radius: 50px !important;
        color: var(--text-main) !important;
        font-weight: 500 !important;
        box-shadow: var(--shadow) !important;
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
        padding: 0.5rem 1.5rem !important;
    }}
    .stButton > button:hover {{
        background: rgba(255, 255, 255, 0.1) !important;
        transform: translateY(-2px) !important;
        border-color: var(--accent) !important;
        color: var(--accent) !important;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3) !important;
    }}
    .stButton > button:active {{
        transform: translateY(0) !important;
    }}

    /* Primary Button */
    .stButton > button[kind="primary"] {{
        background: var(--accent) !important;
        color: white !important;
        border: none !important;
    }}
    .stButton > button[kind="primary"]:hover {{
        background: var(--text-main) !important;
        color: white !important;
    }}

    /* Text Inputs & Text Areas */
    .stTextInput > div > div > input,
    .stTextArea > div > div > textarea {{
        background: rgba(0, 0, 0, 0.2) !important;
        border: 1px solid var(--glass-border) !important;
        border-radius: 12px !important;
        color: var(--text-main) !important;
        backdrop-filter: blur(10px) !important;
        caret-color: var(--accent) !important;
    }}
    .stTextInput > div > div > input:focus,
    .stTextArea > div > div > textarea:focus {{
        background: rgba(0, 0, 0, 0.4) !important;
        border-color: var(--accent) !important;
        box-shadow: 0 0 15px -2px var(--accent) !important;
    }}

    /* Dataframes / Tables */
    .stDataFrame, .stTable {{
        background: var(--glass-bg) !important;
        border-radius: var(--radius) !important;
        padding: 10px !important;
        border: 1px solid var(--glass-border) !important;
    }}

    /* Expander */
    .streamlit-expanderHeader {{
        background: var(--glass-bg) !important;
        border-radius: 12px !important;
        border: 1px solid var(--glass-border) !important;
        backdrop-filter: blur(10px) !important;
        font-weight: 500 !important;
        color: var(--text-main) !important;
    }}
    .streamlit-expanderContent {{
        background: rgba(0, 0, 0, 0.15) !important;
        border-radius: 0 0 12px 12px !important;
        border: 1px solid var(--glass-border) !important;
        border-top: none !important;
        color: var(--text-muted) !important;
    }}

    /* Tabs (Make them look soft and modern) */
    .stTabs [data-baseweb="tab-list"] {{
        gap: 8px;
        background: transparent;
    }}
    .stTabs [data-baseweb="tab"] {{
        background: var(--glass-bg) !important;
        backdrop-filter: blur(10px) !important;
        border: 1px solid var(--glass-border) !important;
        border-radius: 50px !important;
        padding: 10px 24px !important;
        box-shadow: var(--shadow) !important;
        margin-bottom: 10px;
        color: var(--text-muted) !important;
    }}
    .stTabs [aria-selected="true"] {{
        background: rgba(255, 255, 255, 0.1) !important;
        border-color: var(--accent) !important;
        color: var(--accent) !important;
        font-weight: 600 !important;
        box-shadow: 0 0 15px -5px var(--accent) !important;
    }}
    .stTabs [data-baseweb="tab-border"] {{
        display: none !important; /* hide the default underline */
    }}

    /* Sidebar */
    [data-testid="stSidebar"] {{
        background: rgba(0, 0, 0, 0.3) !important;
        backdrop-filter: blur(30px) !important;
        -webkit-backdrop-filter: blur(30px) !important;
        border-right: 1px solid var(--glass-border) !important;
    }}
    
    /* Typography tweaks */
    h1, h2, h3, h4 {{
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
    }}
    
    /* Metric Cards */
    [data-testid="stMetricValue"] {{
        font-size: 2.2rem !important;
        font-weight: 700 !important;
        color: var(--accent) !important;
    }}
    [data-testid="stMetricLabel"] {{
        font-weight: 600 !important;
        font-size: 1rem !important;
    }}

    /* Floating glowing orb animation for analysis */
    @keyframes pulse-glow {{
        0% {{ box-shadow: 0 0 20px 0 var(--accent); transform: scale(0.98); border-color: var(--glass-border); }}
        50% {{ box-shadow: 0 0 60px 20px var(--accent); transform: scale(1.05); border-color: var(--accent); }}
        100% {{ box-shadow: 0 0 20px 0 var(--accent); transform: scale(0.98); border-color: var(--glass-border); }}
    }}
    .glow-orb {{
        width: 150px;
        height: 150px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.4);
        border: 2px solid var(--glass-border);
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 4rem;
        animation: pulse-glow 3s infinite ease-in-out;
        backdrop-filter: blur(15px);
    }}

    /* Chatbot Bubbles */
    @keyframes chatSlideInLeft {{
        0% {{ opacity: 0; transform: translateX(-20px) translateY(10px); }}
        100% {{ opacity: 1; transform: translateX(0) translateY(0); }}
    }}
    @keyframes chatSlideInRight {{
        0% {{ opacity: 0; transform: translateX(20px) translateY(10px); }}
        100% {{ opacity: 1; transform: translateX(0) translateY(0); }}
    }}

    .chat-bubble-user {{
        background: linear-gradient(135deg, var(--accent), var(--bg-grad-1));
        color: white;
        padding: 14px 20px;
        border-radius: 20px 20px 0px 20px;
        margin: 12px 0;
        max-width: 80%;
        margin-left: auto;
        box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        border: 1px solid rgba(255,255,255,0.2);
        animation: chatSlideInRight 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }}
    .chat-bubble-ai {{
        background: var(--glass-bg);
        backdrop-filter: blur(15px);
        border: 1px solid var(--glass-border);
        color: var(--text-main);
        padding: 14px 20px;
        border-radius: 20px 20px 20px 0px;
        margin: 12px 0;
        max-width: 80%;
        box-shadow: var(--shadow);
        animation: chatSlideInLeft 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }}
    
    /* Login Shapes / Floating elements */
    @keyframes float1 {{ 0%, 100% {{ transform: translateY(0) rotate(0deg); }} 50% {{ transform: translateY(-30px) rotate(15deg) scale(1.1); }} }}
    @keyframes float2 {{ 0%, 100% {{ transform: translateY(0) rotate(0deg); }} 50% {{ transform: translateY(30px) rotate(-15deg) scale(1.1); }} }}
    
    .floating-shape-1 {{
        position: absolute; width: 300px; height: 300px; border-radius: 50%;
        background: radial-gradient(circle, var(--accent) 0%, transparent 70%);
        top: -100px; left: -100px; opacity: 0.15; filter: blur(40px); z-index: -1;
        animation: float1 12s ease-in-out infinite; pointer-events: none;
    }}
    .floating-shape-2 {{
        position: absolute; width: 400px; height: 400px; border-radius: 50%;
        background: radial-gradient(circle, var(--bg-grad-1) 0%, transparent 70%);
        bottom: -150px; right: -150px; opacity: 0.15; filter: blur(60px); z-index: -1;
        animation: float2 15s ease-in-out infinite; pointer-events: none;
    }}
    .login-container {{
        position: relative; z-index: 1; animation: popIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }}
    
    /* Ensure markdown and standard text are white-ish */
    p, span, div {{
        color: var(--text-main);
    }}
    </style>
    """
    return css
