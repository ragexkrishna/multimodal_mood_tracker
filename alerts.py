import pandas as pd
from datetime import datetime, timedelta

# ─────────────────────────────────────────────
# Alert Definitions
# ─────────────────────────────────────────────
ALERT_TYPES = {
    "sad_streak":       {"level": "error",   "icon": "🔴"},
    "stress":           {"level": "warning",  "icon": "🟠"},
    "mood_swing":       {"level": "warning",  "icon": "🟡"},
    "inactivity":       {"level": "info",     "icon": "🔵"},
    "positive_streak":  {"level": "success",  "icon": "🟢"},
    "worsening_trend":  {"level": "error",    "icon": "🔴"},
    "improving_trend":  {"level": "success",  "icon": "🟢"},
    "journal_prompt":   {"level": "info",     "icon": "🔵"},
    "crisis":           {"level": "error",    "icon": "🚨"},
}

CRISIS_KEYWORDS = [
    "hopeless", "worthless", "can't go on", "give up", "end it",
    "no point", "no reason to live", "hate myself", "hate my life",
    "want to die", "suicide", "self harm", "hurt myself"
]


def analyze_mood_patterns(df: pd.DataFrame) -> list[dict]:
    """
    Analyze a user's journal DataFrame and return a list of alert dicts.
    Each alert: {type, level, icon, title, message, suggestion, timestamp}
    """
    alerts = []

    if df is None or df.empty:
        return alerts

    # Ensure Date column is datetime
    df = df.copy()
    df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
    df = df.dropna(subset=["Date"]).sort_values("Date")

    now = datetime.now()

    # ── 1. CRISIS DETECTION (highest priority) ─────────────────────────────
    recent_entries = df[df["Date"] >= now - timedelta(days=3)]
    if not recent_entries.empty:
        for _, row in recent_entries.iterrows():
            entry_text = str(row.get("Entry", "")).lower()
            if any(kw in entry_text for kw in CRISIS_KEYWORDS):
                alerts.append(_make_alert(
                    atype="crisis",
                    title="🚨 Immediate Support May Be Needed",
                    message="Your recent entries contain language that suggests you may be in distress.",
                    suggestion="Please reach out to a trusted person or call a mental health helpline immediately. You're not alone. 💙\n\n**iCall (India):** 9152987821 | **Vandrevala Foundation:** 1860-2662-345"
                ))
                break  # Only show once

    moods = df["Mood"].tolist()
    dates = df["Date"].tolist()
    intensities = df["Intensity"].tolist() if "Intensity" in df.columns else []

    # ── 2. SAD STREAK (3+ consecutive sad entries) ──────────────────────────
    consecutive_sad = _longest_consecutive(moods[-10:], "sad")
    if consecutive_sad >= 5:
        alerts.append(_make_alert(
            atype="sad_streak",
            title=f"Prolonged Low Mood Detected ({consecutive_sad} entries in a row)",
            message="You've logged sadness in 5 or more consecutive entries.",
            suggestion="This pattern may indicate ongoing emotional difficulty. Consider talking to a therapist, calling a friend, or practicing a grounding exercise like the 5-4-3-2-1 technique."
        ))
    elif consecutive_sad >= 3:
        alerts.append(_make_alert(
            atype="sad_streak",
            title=f"Low Mood Pattern Detected ({consecutive_sad} entries in a row)",
            message="You've been feeling sad across your last few entries.",
            suggestion="Try a short walk, journaling about one good thing from today, or reaching out to someone you trust."
        ))

    # ── 3. HIGH STRESS / INTENSITY ──────────────────────────────────────────
    if len(intensities) >= 3:
        recent_intensity = [i for i in intensities[-5:] if isinstance(i, (int, float)) and not pd.isna(i)]
        if recent_intensity:
            avg_intensity = sum(recent_intensity) / len(recent_intensity)
            if avg_intensity >= 8:
                alerts.append(_make_alert(
                    atype="stress",
                    title=f"High Emotional Intensity (avg {avg_intensity:.1f}/10)",
                    message="Your recent entries show very high emotional intensity.",
                    suggestion="Try a 5-minute deep breathing session: inhale 4s, hold 4s, exhale 6s. Reducing stimulants (caffeine, screens) before bed can also help."
                ))
            elif avg_intensity >= 6.5:
                alerts.append(_make_alert(
                    atype="stress",
                    title=f"Elevated Emotional Intensity (avg {avg_intensity:.1f}/10)",
                    message="Your recent emotional intensity is above average.",
                    suggestion="Consider scheduling some intentional downtime or a relaxing activity today."
                ))

    # ── 4. MOOD SWINGS (rapid alternation between happy & sad) ─────────────
    if len(moods) >= 6:
        recent_moods = moods[-6:]
        swings = sum(
            1 for i in range(1, len(recent_moods))
            if {recent_moods[i-1], recent_moods[i]} == {"happy", "sad"}
        )
        if swings >= 3:
            alerts.append(_make_alert(
                atype="mood_swing",
                title="Emotional Instability Pattern Detected",
                message=f"Your mood has shifted sharply between happy and sad {swings} times in recent entries.",
                suggestion="Mood swings can be triggered by sleep changes, diet, or stress. Try to identify external triggers and maintain consistent sleep and meal times."
            ))

    # ── 5. INACTIVITY (no entries in 3+ days) ──────────────────────────────
    if dates:
        last_entry_date = pd.Timestamp(dates[-1])
        days_since = (pd.Timestamp(now) - last_entry_date).days
        if days_since >= 7:
            alerts.append(_make_alert(
                atype="inactivity",
                title=f"No Journal Entry in {days_since} Days",
                message="Regular journaling helps you understand your emotional patterns better.",
                suggestion="Even a one-sentence entry counts! Try: 'Today I felt ___ because ___.' Consistency is more important than length."
            ))
        elif days_since >= 3:
            alerts.append(_make_alert(
                atype="inactivity",
                title=f"You Haven't Journaled in {days_since} Days",
                message="We missed you! Tracking moods regularly gives more accurate insights.",
                suggestion="Take 2 minutes to write a quick entry — even just about one thing on your mind."
            ))

    # ── 6. WORSENING TREND (downward mood trajectory) ──────────────────────
    if len(moods) >= 7:
        mood_scores = _moods_to_scores(moods[-7:])
        slope = _linear_slope(mood_scores)
        if slope <= -0.2:
            alerts.append(_make_alert(
                atype="worsening_trend",
                title="Declining Mood Trend Over the Last Week",
                message="Your mood scores show a downward trend over your recent entries.",
                suggestion="Consider what has changed recently — sleep, relationships, workload. Small positive habits (exercise, sunlight, social contact) can shift this trend."
            ))

    # ── 7. IMPROVING TREND ─────────────────────────────────────────────────
        elif slope >= 0.2:
            alerts.append(_make_alert(
                atype="improving_trend",
                title="Your Mood Is Improving! 🎉",
                message="Your recent entries show a positive upward trend.",
                suggestion="Keep doing what's working! Note what habits or events are helping so you can build on them."
            ))

    # ── 8. POSITIVE STREAK ─────────────────────────────────────────────────
    positive_streak = _longest_consecutive(moods[-10:], "happy")
    if positive_streak >= 5:
        alerts.append(_make_alert(
            atype="positive_streak",
            title=f"Amazing Streak! {positive_streak} Happy Entries in a Row 🌟",
            message="You've been consistently logging positive moods.",
            suggestion="Fantastic! Write down what's been working for you so you can revisit it during harder times."
        ))

    # ── 9. JOURNAL PROMPT (low entry variety) ──────────────────────────────
    if len(df) >= 5:
        unique_moods = df["Mood"].nunique()
        if unique_moods == 1 and len(df) >= 10:
            alerts.append(_make_alert(
                atype="journal_prompt",
                title="Only One Mood Logged Across All Entries",
                message=f"All {len(df)} of your entries show the same mood: **{df['Mood'].iloc[0]}**.",
                suggestion="Try describing your emotions with more nuance. Instead of 'neutral', what does it feel like? Flat? Tired? Okay? Detailed entries give better insights."
            ))

    # Sort: crisis first, then errors, then warnings, then info/success
    level_order = {"error": 0, "warning": 1, "info": 2, "success": 3}
    alerts.sort(key=lambda a: level_order.get(a["level"], 4))
    return alerts


# ─────────────────────────────────────────────
# Streamlit Display Functions
# ─────────────────────────────────────────────
def show_alerts_sidebar(alerts: list[dict]):
    """Show a compact alert summary in the sidebar."""
    import streamlit as st

    if not alerts:
        st.markdown(
            '<div style="background:#d4edda;padding:10px;border-radius:8px;margin:5px 0;text-align:center;">'
            '✅ <strong>All good!</strong><br><small>No alerts right now</small></div>',
            unsafe_allow_html=True
        )
        return

    errors   = [a for a in alerts if a["level"] == "error"]
    warnings = [a for a in alerts if a["level"] == "warning"]
    infos    = [a for a in alerts if a["level"] in ("info", "success")]

    parts = []
    if errors:   parts.append(f"🔴 {len(errors)} urgent")
    if warnings: parts.append(f"🟠 {len(warnings)} warning{'s' if len(warnings)>1 else ''}")
    if infos:    parts.append(f"🔵 {len(infos)} notice{'s' if len(infos)>1 else ''}")

    summary = " · ".join(parts)
    bg = "#f8d7da" if errors else "#fff3cd" if warnings else "#cce5ff"

    st.markdown(
        f'<div style="background:{bg};padding:10px;border-radius:8px;margin:5px 0;text-align:center;">'
        f'🔔 <strong>{len(alerts)} Alert{"s" if len(alerts)>1 else ""}</strong><br>'
        f'<small>{summary}</small></div>',
        unsafe_allow_html=True
    )


def show_alerts_page(alerts: list[dict]):
    """Full-page alert display for the dedicated Alerts tab."""
    import streamlit as st

    st.header("🔔 Smart Alerts & Notifications")
    st.write("Based on your journal history, here are personalized insights and alerts.")

    if not alerts:
        st.markdown("""
        <div style='text-align:center;padding:40px;background:#d4edda;border-radius:12px;margin-top:20px;'>
            <h2>✅ All Clear!</h2>
            <p style='color:#155724;font-size:16px;'>No alerts right now. You're doing great — keep journaling!</p>
        </div>
        """, unsafe_allow_html=True)
        return

    # Summary row
    errors = [a for a in alerts if a["level"] == "error"]
    warnings = [a for a in alerts if a["level"] == "warning"]
    infos   = [a for a in alerts if a["level"] in ("info", "success")]
    successes = [a for a in alerts if a["level"] == "success"]

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("🔴 Urgent", len(errors))
    c2.metric("🟠 Warnings", len(warnings))
    c3.metric("🔵 Notices", len(infos))
    c4.metric("🟢 Positive", len(successes))

    st.markdown("---")

    # Display each alert as a styled card
    for alert in alerts:
        _render_alert_card(alert)


def _render_alert_card(alert: dict):
    """Render a single alert as a styled Streamlit card."""
    import streamlit as st

    level = alert["level"]
    colors = {
        "error":   ("#f8d7da", "#721c24", "#f5c6cb"),
        "warning": ("#fff3cd", "#856404", "#ffc107"),
        "success": ("#d4edda", "#155724", "#c3e6cb"),
        "info":    ("#cce5ff", "#004085", "#b8daff"),
    }
    bg, text_color, border = colors.get(level, colors["info"])
    icon = alert.get("icon", "ℹ️")

    with st.container():
        st.markdown(f"""
        <div style='
            background:{bg};
            color:{text_color};
            border:1px solid {border};
            border-left:5px solid {text_color};
            border-radius:10px;
            padding:16px 20px;
            margin:10px 0;
        '>
            <h4 style='margin:0 0 6px 0;'>{icon} {alert["title"]}</h4>
            <p style='margin:0 0 8px 0;font-size:14px;'>{alert["message"]}</p>
            <details>
                <summary style='cursor:pointer;font-weight:600;font-size:13px;'>💡 Suggestion</summary>
                <p style='margin:8px 0 0 0;font-size:13px;'>{alert["suggestion"]}</p>
            </details>
        </div>
        """, unsafe_allow_html=True)


# ─────────────────────────────────────────────
# Helper Functions
# ─────────────────────────────────────────────
def _make_alert(atype: str, title: str, message: str, suggestion: str) -> dict:
    meta = ALERT_TYPES.get(atype, {"level": "info", "icon": "ℹ️"})
    return {
        "type": atype,
        "level": meta["level"],
        "icon": meta["icon"],
        "title": title,
        "message": message,
        "suggestion": suggestion,
        "timestamp": datetime.now(),
    }


def _longest_consecutive(moods: list, target: str) -> int:
    """Count the longest consecutive run of `target` mood at the END of the list."""
    count = 0
    for mood in reversed(moods):
        if mood == target:
            count += 1
        else:
            break
    return count


def _moods_to_scores(moods: list) -> list:
    """Convert mood strings to numeric scores for trend analysis."""
    mapping = {"happy": 2, "neutral": 1, "sad": 0}
    return [mapping.get(m, 1) for m in moods]


def _linear_slope(values: list) -> float:
    """Return the slope of a simple linear regression over the values."""
    n = len(values)
    if n < 2:
        return 0.0
    x_mean = (n - 1) / 2
    y_mean = sum(values) / n
    numerator   = sum((i - x_mean) * (v - y_mean) for i, v in enumerate(values))
    denominator = sum((i - x_mean) ** 2 for i in range(n))
    return numerator / denominator if denominator else 0.0
