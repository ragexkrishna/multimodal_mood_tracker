"""
therapist_finder.py
Therapist & Psychiatrist Finder for the Multimodal Mood Tracker.

Uses 100% FREE, no-API-key services:
  - Nominatim (OpenStreetMap) for geocoding city → lat/lng
  - Overpass API (OpenStreetMap) for querying nearby mental health clinics
  - folium + streamlit-folium for interactive map rendering
  
Also always shows a curated list of trusted online therapy platforms as backup.
"""

import streamlit as st
import requests
import math
import time
from typing import Optional

# ─────────────────────────────────────────────────────────────────────────────
# CURATED FALLBACK DATA  (always shown, no API needed)
# ─────────────────────────────────────────────────────────────────────────────
CURATED_PLATFORMS = [
    {
        "name": "Practo",
        "speciality": "Therapists & Psychiatrists",
        "description": "India's largest platform to find verified therapists and psychiatrists near you. Book video or in-clinic consultations.",
        "url": "https://www.practo.com/search/doctors?results_type=doctor&q=%5B%7B%22word%22%3A%22therapist%22%7D%5D&city=",
        "rating": 4.5,
        "icon": "🏥",
        "color": "#14B8A6",
        "free": False,
        "tag": "In-Person + Online",
        "has_city": True,
    },
    {
        "name": "iCall",
        "speciality": "Counsellors & Therapists",
        "description": "Psychosocial helpline by TISS offering affordable counselling. First session is completely free.",
        "url": "https://icallhelpline.org/",
        "phone": "9152987821",
        "rating": 4.7,
        "icon": "📞",
        "color": "#6366F1",
        "free": True,
        "tag": "Free / Affordable",
        "has_city": False,
    },
    {
        "name": "Vandrevala Foundation",
        "speciality": "Crisis & Mental Health Support",
        "description": "24/7 free mental health helpline in multiple Indian languages. Immediate crisis support.",
        "url": "https://www.vandrevalafoundation.com/",
        "phone": "1860-2662-345",
        "rating": 4.8,
        "icon": "🆘",
        "color": "#EF4444",
        "free": True,
        "tag": "24/7 Free Helpline",
        "has_city": False,
    },
    {
        "name": "MindPeers",
        "speciality": "Therapists & Life Coaches",
        "description": "Affordable online therapy sessions with verified professionals. Personalised matching with therapists.",
        "url": "https://mindpeers.co/",
        "rating": 4.4,
        "icon": "🧠",
        "color": "#8B5CF6",
        "free": False,
        "tag": "Online Therapy",
        "has_city": False,
    },
    {
        "name": "YourDOST",
        "speciality": "Emotional Wellness Coaches",
        "description": "Expert guidance for stress, anxiety, relationships & career. Chat, audio or video sessions available.",
        "url": "https://yourdost.com/",
        "rating": 4.3,
        "icon": "💬",
        "color": "#F59E0B",
        "free": False,
        "tag": "Online Sessions",
        "has_city": False,
    },
    {
        "name": "Nimhans Connect",
        "speciality": "Psychiatrists & Psychologists",
        "description": "Free tele-mental health service by NIMHANS & MOHFW. Available 24/7 via toll-free number.",
        "url": "https://nimhansconnect.in/",
        "phone": "080-46110007",
        "rating": 4.6,
        "icon": "🏛️",
        "color": "#10B981",
        "free": True,
        "tag": "Free Government",
        "has_city": False,
    },
]

# ─────────────────────────────────────────────────────────────────────────────
# FREE GEOCODING — Nominatim (OpenStreetMap)
# No API key required. Respects 1 req/sec rate limit.
# ─────────────────────────────────────────────────────────────────────────────
def geocode_city(city: str) -> Optional[tuple]:
    """Convert a city/area name to (lat, lng) using Nominatim — completely free."""
    try:
        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": city,
            "format": "json",
            "limit": 1,
            "addressdetails": 0,
        }
        headers = {"User-Agent": "MoodTracker-HelperApp/1.0 (mental-wellness)"}
        resp = requests.get(url, params=params, headers=headers, timeout=10)
        data = resp.json()
        if data:
            return float(data[0]["lat"]), float(data[0]["lon"])
    except Exception:
        pass
    return None


# ─────────────────────────────────────────────────────────────────────────────
# FREE NEARBY SEARCH — Overpass API (OpenStreetMap)
# No API key required.
# ─────────────────────────────────────────────────────────────────────────────
def search_nearby_overpass(lat: float, lng: float, radius_m: int, specialty: str) -> list:
    """
    Query OpenStreetMap via Overpass API for mental health facilities.
    Returns list of dicts with name, lat, lng, address fields.
    """
    # Build tag filters based on specialty
    if specialty == "Psychiatrist":
        filters = [
            'node["healthcare"="doctor"]["healthcare:speciality"="psychiatry"]',
            'node["amenity"="doctors"]["healthcare:speciality"="psychiatry"]',
            'node["amenity"="clinic"]["healthcare:speciality"="psychiatry"]',
        ]
    elif specialty == "Therapist / Counsellor":
        filters = [
            'node["healthcare"="therapist"]',
            'node["healthcare"="psychologist"]',
            'node["amenity"="clinic"]["healthcare"="mental_health"]',
        ]
    else:  # Both
        filters = [
            'node["healthcare"="therapist"]',
            'node["healthcare"="psychologist"]',
            'node["healthcare"="doctor"]["healthcare:speciality"="psychiatry"]',
            'node["amenity"="doctors"]["healthcare:speciality"="psychiatry"]',
            'node["amenity"="clinic"]["healthcare"="mental_health"]',
            'node["amenity"="clinic"]["healthcare:speciality"="psychiatry"]',
            'node["amenity"="hospital"]["healthcare:speciality"~"psychiatry|mental"]',
            'way["amenity"="clinic"]["healthcare"="mental_health"]',
            'way["amenity"="hospital"]["healthcare:speciality"~"psychiatry|mental"]',
        ]

    union_body = "\n".join(
        f"  {f}(around:{radius_m},{lat},{lng});" for f in filters
    )
    query = f"""
[out:json][timeout:25];
(
{union_body}
);
out body center;
"""
    try:
        resp = requests.post(
            "https://overpass-api.de/api/interpreter",
            data={"data": query},
            timeout=30,
            headers={"User-Agent": "MoodTracker-HelperApp/1.0"}
        )
        data = resp.json()
        elements = data.get("elements", [])
        results = []
        for el in elements:
            tags = el.get("tags", {})
            name = tags.get("name") or tags.get("name:en") or tags.get("operator")
            if not name:
                continue
            # Determine lat/lng (nodes vs ways)
            plat = el.get("lat") or el.get("center", {}).get("lat")
            plng = el.get("lon") or el.get("center", {}).get("lon")
            if not (plat and plng):
                continue

            phone = tags.get("phone") or tags.get("contact:phone") or tags.get("contact:mobile") or ""
            website = tags.get("website") or tags.get("contact:website") or ""
            street = tags.get("addr:street", "")
            housenumber = tags.get("addr:housenumber", "")
            city_tag = tags.get("addr:city", "")
            address_parts = [p for p in [housenumber, street, city_tag] if p]
            address = ", ".join(address_parts) if address_parts else "Address not listed"
            specialty_tag = (
                tags.get("healthcare:speciality") or
                tags.get("healthcare") or
                tags.get("amenity", "Clinic")
            ).replace("_", " ").title()

            results.append({
                "name": name,
                "lat": float(plat),
                "lng": float(plng),
                "address": address,
                "phone": phone,
                "website": website,
                "specialty": specialty_tag,
            })
        return results
    except Exception as e:
        logger.warning("Overpass API error: %s", e)
        return []


# ─────────────────────────────────────────────────────────────────────────────
# UTILITIES
# ─────────────────────────────────────────────────────────────────────────────
def haversine_km(lat1, lng1, lat2, lng2) -> float:
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi/2)**2 + math.cos(phi1)*math.cos(phi2)*math.sin(dlambda/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ─────────────────────────────────────────────────────────────────────────────
# MAP RENDERING — folium (no API key needed)
# ─────────────────────────────────────────────────────────────────────────────
def render_map(results: list, center_lat: float, center_lng: float):
    """Render an interactive folium map with therapist markers."""
    try:
        import folium
        from streamlit_folium import st_folium

        m = folium.Map(
            location=[center_lat, center_lng],
            zoom_start=13,
            tiles="CartoDB dark_matter",
        )

        # User location marker
        folium.CircleMarker(
            location=[center_lat, center_lng],
            radius=12,
            color="#38BDF8",
            fill=True,
            fill_color="#38BDF8",
            fill_opacity=0.9,
            popup=folium.Popup("<b>📍 Your Location</b>", max_width=200),
            tooltip="📍 Your Location",
        ).add_to(m)

        for i, place in enumerate(results):
            plat, plng = place["lat"], place["lng"]
            name = place["name"]
            address = place["address"]
            phone = place["phone"]
            website = place["website"]
            specialty = place["specialty"]
            dist = haversine_km(center_lat, center_lng, plat, plng)

            phone_html = f'<br>📞 {phone}' if phone else ''
            web_html = f'<br><a href="{website}" target="_blank" style="color:#6366F1;">🌐 Website</a>' if website else ''
            gmaps_link = f"https://www.google.com/maps/search/?api=1&query={plat},{plng}"

            popup_html = f"""
            <div style="font-family: sans-serif; min-width: 210px; line-height:1.5;">
                <b style="font-size:14px;">🏥 {name}</b><br>
                <span style="color:#8B5CF6; font-size:12px;">{specialty}</span><br>
                <span style="font-size:12px; color:#555;">{address}</span>
                {phone_html}
                {web_html}
                <br><span style="color:#38BDF8; font-size:12px;">📍 {dist:.1f} km away</span><br>
                <a href="{gmaps_link}" target="_blank" style="color:#6366F1; font-size:12px;">🗺️ Open in Google Maps</a>
            </div>
            """

            folium.Marker(
                location=[plat, plng],
                popup=folium.Popup(popup_html, max_width=290),
                tooltip=f"🏥 {name} ({dist:.1f} km)",
                icon=folium.Icon(
                    color="purple" if i % 3 == 0 else ("blue" if i % 3 == 1 else "darkblue"),
                    icon="plus-sign",
                    prefix="glyphicon",
                ),
            ).add_to(m)

        st_folium(m, width="100%", height=500, returned_objects=[])

    except ImportError:
        st.warning("📦 Map libraries not installed. Run: `pip install folium streamlit-folium`")


# ─────────────────────────────────────────────────────────────────────────────
# CLINIC RESULT CARDS
# ─────────────────────────────────────────────────────────────────────────────
def render_place_cards(results: list, center_lat: float, center_lng: float):
    """Render styled glass cards for each OSM result."""
    if not results:
        st.markdown("""
        <div class="glass-card" style="text-align:center; padding: 32px;">
            <p style="font-size: 1.1rem;">😔 No clinics found in OpenStreetMap for this area.</p>
            <p style="color: var(--text-muted); font-size: 0.9rem;">
                OpenStreetMap data can be sparse in some cities. Try the 
                <b>Google Maps direct link</b> above or the curated platforms below.
            </p>
        </div>
        """, unsafe_allow_html=True)
        return

    st.markdown(f"### 🏥 Found {len(results)} Clinics Nearby")
    cols = st.columns(2)
    for i, place in enumerate(results):
        name = place["name"]
        address = place["address"]
        phone = place["phone"]
        website = place["website"]
        specialty = place["specialty"]
        dist = haversine_km(center_lat, center_lng, place["lat"], place["lng"])
        gmaps_url = f"https://www.google.com/maps/search/?api=1&query={place['lat']},{place['lng']}"

        phone_html = f'<a href="tel:{phone}" style="color:var(--accent); font-size:0.82rem; margin-right:8px;">📞 {phone}</a>' if phone else ""
        web_html = f'<a href="{website}" target="_blank" style="color:var(--accent); font-size:0.82rem; margin-right:8px;">🌐 Website</a>' if website else ""

        with cols[i % 2]:
            st.markdown(f"""
            <div class="glass-card" style="animation-delay:{i * 0.05}s; animation-fill-mode:both;
                 border-left: 3px solid #6366F1; padding: 18px; margin-bottom: 14px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                    <div style="flex:1; min-width:0;">
                        <h4 style="margin:0 0 2px 0; font-size:1rem; color:var(--text-main);">🏥 {name}</h4>
                        <span style="display:inline-block; background:rgba(139,92,246,0.2); border:1px solid #8B5CF6;
                               border-radius:12px; padding:1px 9px; font-size:0.72rem; color:#C084FC; margin-bottom:6px;">
                            {specialty}
                        </span>
                        <p style="margin:0; font-size:0.82rem; color:var(--text-muted);">{address}</p>
                    </div>
                    <span style="background:rgba(99,102,241,0.15); border:1px solid #6366F1; border-radius:20px;
                           padding:3px 10px; font-size:0.75rem; color:#818CF8; white-space:nowrap; margin-left:10px;">
                        📍 {dist:.1f} km
                    </span>
                </div>
                <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                    {phone_html}
                    {web_html}
                    <a href="{gmaps_url}" target="_blank"
                       style="background:rgba(99,102,241,0.2); border:1px solid #6366F1; color:#818CF8;
                              padding:5px 14px; border-radius:20px; text-decoration:none; font-size:0.82rem;">
                        🗺️ Get Directions
                    </a>
                </div>
            </div>
            """, unsafe_allow_html=True)


# ─────────────────────────────────────────────────────────────────────────────
# CURATED PLATFORM CARDS
# ─────────────────────────────────────────────────────────────────────────────
def render_curated_suggestions(city: str = ""):
    """Render the always-visible curated therapy platform cards."""
    st.markdown("""
    <div class="glass-card" style="animation-delay:0.2s; animation-fill-mode:both;
         border-left:3px solid #10B981; padding:20px 24px;">
        <h3 style="margin:0 0 6px 0;">🌐 Trusted Online Therapy Platforms</h3>
        <p style="color:var(--text-muted); margin:0; font-size:0.9rem;">
            These verified platforms connect you with licensed therapists and psychiatrists 
            — online or in-person, available right now.
        </p>
    </div>
    """, unsafe_allow_html=True)

    cols = st.columns(3)
    for i, p in enumerate(CURATED_PLATFORMS):
        url = p["url"] + city if p.get("has_city") and city else p["url"]
        phone_html = (f'<a href="tel:{p["phone"]}" style="display:block;margin-top:6px;color:{p["color"]};font-size:0.88rem;">📞 {p["phone"]}</a>') if p.get("phone") else ""
        free_badge = '<span style="background:#10B981;color:white;padding:2px 8px;border-radius:12px;font-size:0.7rem;font-weight:700;margin-left:6px;">FREE</span>' if p["free"] else ""
        btn_style = f"display:inline-block;margin-top:12px;background:{p['color']};color:white;padding:7px 20px;border-radius:20px;text-decoration:none;font-size:0.85rem;font-weight:600;box-shadow:0 4px 15px rgba(0,0,0,0.3);"
        card_html = (
            f'<div class="glass-card" style="animation-delay:{0.3 + i*0.07}s;animation-fill-mode:both;border-top:3px solid {p["color"]};text-align:center;padding:22px 16px;">'
            f'<div style="font-size:2.4rem;margin-bottom:8px;">{p["icon"]}</div>'
            f'<h4 style="margin:0 0 4px 0;color:{p["color"]};">{p["name"]} {free_badge}</h4>'
            f'<span style="background:rgba(255,255,255,0.07);border-radius:20px;padding:2px 10px;font-size:0.73rem;color:var(--text-muted);">{p["tag"]}</span>'
            f'<p style="font-size:0.84rem;color:var(--text-muted);margin:12px 0 8px;">{p["description"]}</p>'
            f'{phone_html}'
            f'<a href="{url}" target="_blank" style="{btn_style}">Book Now &rarr;</a>'
            f'</div>'
        )
        with cols[i % 3]:
            st.markdown(card_html, unsafe_allow_html=True)


# ─────────────────────────────────────────────────────────────────────────────
# MAIN ENTRY POINT
# ─────────────────────────────────────────────────────────────────────────────
def show_therapist_finder():
    """Main UI for the Therapist & Psychiatrist Finder tab."""

    # ── Hero ──────────────────────────────────────────────────────────────────
    st.markdown("""
    <div class="glass-card" style="animation-delay:0.05s; animation-fill-mode:both;
         background:linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3));
         border:1px solid rgba(139,92,246,0.4); text-align:center; padding:36px;">
        <div style="font-size:3rem; margin-bottom:8px;">🏥</div>
        <h2 style="margin:0 0 10px 0; font-size:1.9rem;">Find Professional Help Near You</h2>
        <p style="color:var(--text-muted); font-size:1rem; max-width:560px; margin:0 auto;">
            Discover therapists and psychiatrists in your area using OpenStreetMap — 
            completely free, no account or API key needed.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # ── Crisis Banner ─────────────────────────────────────────────────────────
    st.markdown("""
    <div style="background:rgba(239,68,68,0.12); border:1px solid rgba(239,68,68,0.4);
                border-radius:14px; padding:14px 20px; margin-bottom:20px;">
        <span style="font-size:1.3rem;">🚨</span>
        <b style="color:#FCA5A5; margin-left:8px;">In a mental health crisis?</b>
        <p style="margin:4px 0 0 28px; color:var(--text-muted); font-size:0.88rem;">
            iCall: <b>9152987821</b> &nbsp;|&nbsp;
            Vandrevala Foundation: <b>1860-2662-345</b> &nbsp;|&nbsp;
            Nimhans: <b>080-46110007</b> &nbsp;|&nbsp;
            Emergency: <b>112</b>
        </p>
    </div>
    """, unsafe_allow_html=True)

    # ── Search Controls ────────────────────────────────────────────────────────
    col_city, col_specialty, col_radius = st.columns([3, 2, 2])
    with col_city:
        city_input = st.text_input(
            "📍 City / Area",
            placeholder="e.g. Mumbai, Bengaluru, Pune...",
            key="therapist_city",
        )
    with col_specialty:
        specialty = st.selectbox(
            "👤 Specialty",
            ["Therapists & Psychiatrists", "Therapist / Counsellor", "Psychiatrist"],
            key="therapist_specialty",
        )
    with col_radius:
        radius_km = st.selectbox(
            "📏 Radius",
            [2, 5, 10, 20],
            index=1,
            key="therapist_radius",
        )

    st.info(
        "ℹ️ **Powered by OpenStreetMap** (completely free, no key needed). "
        "Clinic data may be limited in some cities — the curated platforms below are always available.",
        icon="🗺️"
    )

    # ── Search Button ──────────────────────────────────────────────────────────
    search_col, _ = st.columns([2, 5])
    with search_col:
        search_clicked = st.button("🔍 Search Nearby", type="primary", use_container_width=True)

    if search_clicked:
        if not city_input.strip():
            st.warning("⚠️ Please enter a city or area name.")
        else:
            with st.spinner(f"📍 Locating **{city_input}**..."):
                time.sleep(0.2)  # respect Nominatim rate limit
                coords = geocode_city(city_input.strip())

            if not coords:
                st.error("❌ Could not find that location. Check the spelling and try again.")
            else:
                center_lat, center_lng = coords
                st.success(f"📍 Located: **{city_input}** ({center_lat:.4f}, {center_lng:.4f})")

                with st.spinner("🗺️ Querying mental health clinics via OpenStreetMap..."):
                    results = search_nearby_overpass(
                        center_lat, center_lng,
                        radius_m=radius_km * 1000,
                        specialty=specialty,
                    )

                # Cache results in session to avoid re-querying on rerun
                st.session_state["last_therapist_results"] = results
                st.session_state["last_therapist_center"] = (center_lat, center_lng)
                st.session_state["last_therapist_city"] = city_input.strip()

    # ── Display cached results ─────────────────────────────────────────────────
    if st.session_state.get("last_therapist_results") is not None:
        results = st.session_state["last_therapist_results"]
        c_lat, c_lng = st.session_state["last_therapist_center"]
        city_cached = st.session_state.get("last_therapist_city", "")

        if results:
            st.markdown("### 🗺️ Interactive Map")
            st.caption(
                "Click any 🏥 marker for details. Blue circle = your location. "
                "Map tiles © OpenStreetMap contributors."
            )
            render_map(results, c_lat, c_lng)
            st.markdown("<br>", unsafe_allow_html=True)
        render_place_cards(results, c_lat, c_lng)

        # Always provide a Google Maps fallback link too
        encoded_city = city_cached.replace(" ", "+")
        gmaps_url = f"https://www.google.com/maps/search/therapist+psychiatrist+near+{encoded_city}"
        st.markdown(f"""
        <div style="text-align:center; margin: 4px 0 28px 0;">
            <a href="{gmaps_url}" target="_blank"
               style="color:var(--accent); font-size:0.9rem; text-decoration:none;">
                🌐 Also search "{city_cached}" directly in Google Maps →
            </a>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("---")

    # ── Always render curated suggestions ─────────────────────────────────────
    render_curated_suggestions(city=city_input.strip() if "city_input" in dir() and city_input else "")
