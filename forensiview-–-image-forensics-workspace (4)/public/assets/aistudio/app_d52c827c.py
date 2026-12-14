import streamlit as st
from PIL import Image, ImageChops, ImageEnhance, ImageStat, ExifTags
from io import BytesIO
import html
import base64
import os
from datetime import datetime

# ==================================================
# 1. PAGE CONFIGURATION
# ==================================================
st.set_page_config(
    page_title="ForensiView – Image Forensics Workspace",
    page_icon="🔍",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ==================================================
# 2. SESSION STATE INITIALIZATION
# ==================================================
if "page" not in st.session_state:
    st.session_state.page = "Home"

if "analysis" not in st.session_state:
    st.session_state.analysis = None

if "theme" not in st.session_state:
    st.session_state.theme = "dark"

if "loaded_sample" not in st.session_state:
    st.session_state.loaded_sample = False

if "loaded_meta_sample" not in st.session_state:
    st.session_state.loaded_meta_sample = False


# ==================================================
# 3. ROBUST ASSET LOADER (Cross-Platform / VS Code)
# Uses absolute path relative to this script file
# ==================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def get_asset_path(filename):
    """Find asset path across common project layouts."""
    search_paths = [
        os.path.join(BASE_DIR, "assets", filename),
        os.path.join(BASE_DIR, "public", "assets", filename),
        os.path.join(BASE_DIR, "src", "assets", "images", filename),
        os.path.join(os.getcwd(), "assets", filename),
        os.path.join(os.getcwd(), filename),
    ]
    for p in search_paths:
        if os.path.exists(p) and os.path.isfile(p):
            return p
    return None


def get_hero_bg_data_uri():
    """Load hero background image as base64 data URI."""
    img_path = get_asset_path("forensic_hero_bg.jpg")
    if img_path:
        try:
            with open(img_path, "rb") as f:
                encoded = base64.b64encode(f.read()).decode("utf-8")
                return f"data:image/jpeg;base64,{encoded}"
        except Exception:
            return None
    return None


hero_bg_uri = get_hero_bg_data_uri()
is_dark = (st.session_state.theme == "dark")


# ==================================================
# 4. STREAMLIT CUSTOM STYLING (MATCHES AI STUDIO PREVIEW)
# ==================================================
# Build dynamic hero background CSS
if hero_bg_uri:
    if is_dark:
        hero_bg_css = f"""
            background: linear-gradient(135deg, rgba(11, 20, 38, 0.94) 0%, rgba(15, 23, 42, 0.88) 55%, rgba(30, 41, 59, 0.78) 100%), url('{hero_bg_uri}');
            background-size: cover;
            background-position: center;
        """
    else:
        hero_bg_css = f"""
            background: linear-gradient(135deg, rgba(248, 250, 252, 0.96) 0%, rgba(241, 245, 249, 0.90) 55%, rgba(226, 232, 240, 0.82) 100%), url('{hero_bg_uri}');
            background-size: cover;
            background-position: center;
        """
else:
    if is_dark:
        hero_bg_css = """
            background: linear-gradient(135deg, #0B1426 0%, #111E38 50%, #1A284A 100%);
        """
    else:
        hero_bg_css = """
            background: linear-gradient(135deg, #EEF2F6 0%, #FFFFFF 50%, #E2E8F0 100%);
        """

# Theme palette values
if is_dark:
    theme_bg = "#0B1120"
    theme_surface = "#131F33"
    theme_border = "rgba(148, 163, 184, 0.16)"
    theme_text = "#F1F5F9"
    theme_muted = "#94A3B8"
    hero_title_color = "#FFFFFF"
    hero_desc_color = "#CBD5E1"
    hero_kicker_color = "#38BDF8"
    hero_tagline_color = "#7DD3FC"
    hero_border = "rgba(129, 140, 248, 0.28)"
else:
    theme_bg = "#F8FAFC"
    theme_surface = "#FFFFFF"
    theme_border = "rgba(148, 163, 184, 0.22)"
    theme_text = "#0F172A"
    theme_muted = "#64748B"
    hero_title_color = "#0F172A"
    hero_desc_color = "#475569"
    hero_kicker_color = "#4F46E5"
    hero_tagline_color = "#4338CA"
    hero_border = "rgba(99, 102, 241, 0.25)"


st.markdown(f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

/* Main App Container */
.stApp {{
    background-color: {theme_bg} !important;
    color: {theme_text} !important;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif !important;
}}

/* Fix Streamlit top header overlap */
header[data-testid="stHeader"] {{
    background: transparent !important;
    pointer-events: none !important;
    height: 3.5rem !important;
    z-index: 50 !important;
}}

header[data-testid="stHeader"] > * {{
    pointer-events: auto !important;
}}

/* Remove default Streamlit top decoration stripe */
[data-testid="stDecoration"] {{
    display: none !important;
}}

/* Generous top clearance so custom header is never covered */
.block-container {{
    max-width: 1240px;
    padding-top: 4.5rem !important;
    padding-bottom: 3.5rem !important;
}}

@media (max-width: 768px) {{
    .block-container {{
        padding-top: 4.2rem !important;
    }}
}}

/* Typography */
h1, h2, h3, h4, h5, h6 {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-weight: 700 !important;
    color: {theme_text} !important;
    letter-spacing: -0.02em !important;
}}

p, span, label, div {{
    font-family: 'Plus Jakarta Sans', sans-serif;
}}

/* Sidebar Design */
[data-testid="stSidebar"] {{
    background-color: {theme_surface} !important;
    border-right: 1px solid {theme_border} !important;
}}

[data-testid="stSidebar"] > div:first-child {{
    background-color: {theme_surface} !important;
}}

.fv-brand-wrapper {{
    padding: 8px 0 16px 0;
    border-bottom: 1px solid {theme_border};
    margin-bottom: 14px;
}}

.fv-brand-title {{
    font-size: 1.3rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: {theme_text};
    display: flex;
    align-items: center;
    gap: 8px;
}}

.fv-brand-sub {{
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: {theme_muted};
    margin-top: 4px;
    font-weight: 600;
}}

/* Sidebar Nav Buttons */
[data-testid="stSidebar"] .stButton > button {{
    width: 100% !important;
    text-align: left !important;
    justify-content: flex-start !important;
    border-radius: 9px !important;
    font-size: 0.88rem !important;
    font-weight: 500 !important;
    padding: 10px 14px !important;
    min-height: 42px !important;
    background: transparent !important;
    color: {theme_muted} !important;
    border: 1px solid transparent !important;
    transition: all 0.15s ease-in-out !important;
}}

[data-testid="stSidebar"] .stButton > button:hover {{
    background: rgba(99, 102, 241, 0.12) !important;
    color: {theme_text} !important;
    border-color: rgba(99, 102, 241, 0.25) !important;
}}

[data-testid="stSidebar"] .stButton > button[kind="primary"] {{
    background: rgba(99, 102, 241, 0.18) !important;
    color: {"#818CF8" if is_dark else "#4F46E5"} !important;
    border: 1px solid {"rgba(129, 140, 248, 0.45)" if is_dark else "rgba(99, 102, 241, 0.35)"} !important;
    font-weight: 700 !important;
}}

/* Hero Card */
.fv-hero-card {{
    {hero_bg_css}
    border: 1px solid {hero_border};
    border-radius: 18px;
    padding: 44px 38px;
    margin-bottom: 24px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, {"0.2" if is_dark else "0.08"});
}}

.fv-hero-kicker {{
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: {hero_kicker_color};
    margin-bottom: 8px;
}}

.fv-hero-title {{
    font-size: clamp(2rem, 3.8vw, 2.75rem);
    font-weight: 800;
    line-height: 1.15;
    margin: 4px 0 10px 0;
    letter-spacing: -0.03em;
    color: {hero_title_color} !important;
}}

.fv-hero-tagline {{
    font-size: 1.2rem;
    font-weight: 600;
    color: {hero_tagline_color};
    margin-bottom: 12px;
}}

.fv-hero-desc {{
    font-size: 1rem;
    line-height: 1.6;
    max-width: 660px;
    color: {hero_desc_color};
    margin-bottom: 0;
}}

/* Unified Feature Cards */
[data-testid="stVerticalBlockBorderWrapper"] {{
    border-radius: 14px !important;
    border: 1px solid {theme_border} !important;
    background-color: {theme_surface} !important;
    transition: all 0.2s ease !important;
    padding: 18px 20px !important;
    box-shadow: 0 1px 3px rgba(0,0,0,{"0.1" if is_dark else "0.04"}) !important;
}}

[data-testid="stVerticalBlockBorderWrapper"]:hover {{
    border-color: rgba(99, 102, 241, 0.45) !important;
    box-shadow: 0 6px 18px rgba(0,0,0,{"0.2" if is_dark else "0.07"}) !important;
}}

.fv-card-icon {{
    font-size: 1.4rem;
    margin-bottom: 8px;
    color: #6366F1;
}}

.fv-card-title {{
    font-size: 1.05rem;
    font-weight: 700;
    color: {theme_text};
    margin-bottom: 6px;
}}

.fv-card-desc {{
    font-size: 0.86rem;
    line-height: 1.55;
    color: {theme_muted};
    margin-bottom: 14px;
    min-height: 52px;
}}

/* Workflow Steps */
.fv-steps-container {{
    background: {theme_surface};
    border: 1px solid {theme_border};
    border-radius: 14px;
    padding: 24px 28px;
    margin-top: 24px;
    margin-bottom: 24px;
}}

.fv-step-num {{
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
    font-weight: 600;
    color: #38BDF8;
    margin-bottom: 4px;
}}

.fv-step-title {{
    font-weight: 700;
    font-size: 0.95rem;
    color: {theme_text};
    margin-bottom: 4px;
}}

.fv-step-desc {{
    font-size: 0.82rem;
    color: {theme_muted};
    line-height: 1.5;
}}

/* Forensic Disclaimer Box */
.fv-disclaimer-box {{
    background: {theme_surface};
    border: 1px solid {theme_border};
    border-radius: 10px;
    padding: 14px 18px;
    font-size: 0.85rem;
    line-height: 1.55;
    color: {theme_text};
    margin: 1.2rem 0;
}}

/* Primary & Action Buttons */
.stButton > button {{
    border-radius: 8px !important;
    font-weight: 600 !important;
    min-height: 42px !important;
    transition: all 0.15s ease !important;
}}

.stDownloadButton > button {{
    border-radius: 8px !important;
    font-weight: 600 !important;
    min-height: 42px !important;
}}

/* Metrics */
[data-testid="stMetric"] {{
    background: {theme_surface} !important;
    border: 1px solid {theme_border} !important;
    border-radius: 12px !important;
    padding: 14px 16px !important;
}}

[data-testid="stMetricValue"] {{
    font-family: 'JetBrains Mono', monospace !important;
    font-size: 1.35rem !important;
}}

/* Footer */
.fv-footer {{
    border-top: 1px solid {theme_border};
    margin-top: 40px;
    padding-top: 20px;
    display: flex;
    justify-content: space-between;
    font-size: 0.78rem;
    color: {theme_muted};
}}
</style>
""", unsafe_allow_html=True)


# ==================================================
# 5. NAVIGATION CONTROLLER
# ==================================================
def navigate(target_page):
    st.session_state.page = target_page
    st.rerun()


# ==================================================
# 6. TOP HEADER BAR: BRAND & THEME TOGGLE
# ==================================================
top_col1, top_col2 = st.columns([3.5, 1.2], vertical_alignment="center")

with top_col1:
    st.markdown(f"""
    <div style="display: flex; align-items: center; gap: 8px; padding: 2px 0;">
        <span style="font-size: 1.25rem;">🔍</span>
        <span style="font-size: 1.18rem; font-weight: 800; letter-spacing: -0.02em; color: {theme_text};">ForensiView</span>
        <span style="color: {theme_muted}; opacity: 0.5; margin: 0 4px;">|</span>
        <span style="font-size: 0.82rem; font-weight: 500; color: {theme_muted};">Image Forensics Workspace</span>
    </div>
    """, unsafe_allow_html=True)

with top_col2:
    # Clean top-right Light / Dark theme switcher
    theme_choice = st.segmented_control(
        "Theme",
        options=["☀️ Light", "🌙 Dark"],
        default="🌙 Dark" if st.session_state.theme == "dark" else "☀️ Light",
        label_visibility="collapsed",
        key="top_theme_control"
    )
    if theme_choice:
        new_theme = "dark" if "Dark" in theme_choice else "light"
        if new_theme != st.session_state.theme:
            st.session_state.theme = new_theme
            st.rerun()

st.markdown(f"""
<div style="height: 1px; background: {theme_border}; margin-top: 8px; margin-bottom: 22px;"></div>
""", unsafe_allow_html=True)


# ==================================================
# 7. SIDEBAR NAVIGATION
# ==================================================
with st.sidebar:
    st.markdown("""
    <div class="fv-brand-wrapper">
        <div class="fv-brand-title">🔍 ForensiView</div>
        <div class="fv-brand-sub">Image Forensics Workspace</div>
    </div>
    """, unsafe_allow_html=True)

    st.caption("WORKSPACE NAVIGATION")

    nav_items = [
        ("⌂", "Home"),
        ("◈", "ELA Forgery Analysis"),
        ("▤", "Image Metadata"),
        ("▧", "Analysis Reports"),
        ("ⓘ", "About ELA"),
    ]

    for icon, name in nav_items:
        is_selected = (st.session_state.page == name)
        if st.button(
            f"{icon}  {name}",
            key=f"nav_btn_{name}",
            use_container_width=True,
            type="primary" if is_selected else "secondary"
        ):
            navigate(name)

    st.divider()

    # Active Session Indicator
    if st.session_state.analysis:
        curr = st.session_state.analysis
        st.markdown(f"""
        <div style="font-size: 0.8rem; padding: 12px; border-radius: 10px; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.25);">
            <div style="font-weight: 700; color: #38BDF8; font-size: 0.76rem; text-transform: uppercase;">Active Session</div>
            <div style="font-weight: 600; margin-top: 3px; word-break: break-all;">{html.escape(curr['name'])}</div>
            <div style="font-family: monospace; font-size: 0.72rem; opacity: 0.7; margin-top: 2px;">
                {curr['width']} × {curr['height']} px · {(curr['size'] / 1024):.1f} KB
            </div>
        </div>
        """, unsafe_allow_html=True)
    else:
        st.caption("No image analyzed in this session.")

    st.caption("ForensiView · Academic Digital Forensics")


# ==================================================
# 8. SHARED FOOTER
# ==================================================
def render_footer():
    st.markdown("""
    <div class="fv-footer">
        <div><strong>ForensiView</strong> — Digital Image Forensics Workspace</div>
        <div>Academic Engineering Project · For Investigation & Research</div>
    </div>
    """, unsafe_allow_html=True)


# ==================================================
# 9. PAGE 1: HOME
# ==================================================
if st.session_state.page == "Home":
    st.markdown("""
    <div class="fv-hero-card">
        <div class="fv-hero-kicker">Digital Image Forensics</div>
        <h1 class="fv-hero-title">ForensiView</h1>
        <div class="fv-hero-tagline">Investigate Images. Discover the Details.</div>
        <p class="fv-hero-desc">
            Explore image compression differences and metadata to support the investigation
            of potentially manipulated images using digital-forensics techniques.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Hero Actions
    c_btn1, c_btn2, _ = st.columns([1.2, 1.2, 2])
    with c_btn1:
        if st.button("Start ELA Analysis →", type="primary", use_container_width=True):
            navigate("ELA Forgery Analysis")
    with c_btn2:
        if st.button("Inspect Metadata", use_container_width=True):
            navigate("Image Metadata")

    st.write("")
    st.markdown("### Forensic Capabilities")

    col1, col2 = st.columns(2, gap="medium")

    with col1:
        with st.container(border=True):
            st.markdown("""
            <div class="fv-card-icon">◈</div>
            <div class="fv-card-title">ELA Forgery Analysis</div>
            <div class="fv-card-desc">
                Examine compression differences by comparing an image with a recompressed version.
                Identify regions where compression error levels deviate.
            </div>
            """, unsafe_allow_html=True)
            if st.button("Open ELA Workspace →", key="btn_home_ela", use_container_width=True):
                navigate("ELA Forgery Analysis")

        st.write("")

        with st.container(border=True):
            st.markdown("""
            <div class="fv-card-icon">▤</div>
            <div class="fv-card-title">Image Metadata</div>
            <div class="fv-card-desc">
                Inspect image dimensions, file properties, format, and available EXIF metadata
                including capture hardware, camera settings, and timestamps.
            </div>
            """, unsafe_allow_html=True)
            if st.button("Inspect Metadata →", key="btn_home_meta", use_container_width=True):
                navigate("Image Metadata")

    with col2:
        with st.container(border=True):
            st.markdown("""
            <div class="fv-card-icon">▧</div>
            <div class="fv-card-title">Analysis Reports</div>
            <div class="fv-card-desc">
                Review the latest analysis from your current session and download
                its structured summary and high-resolution ELA output.
            </div>
            """, unsafe_allow_html=True)
            if st.button("View Session Reports →", key="btn_home_rep", use_container_width=True):
                navigate("Analysis Reports")

        st.write("")

        with st.container(border=True):
            st.markdown("""
            <div class="fv-card-icon">ⓘ</div>
            <div class="fv-card-title">Understanding ELA</div>
            <div class="fv-card-desc">
                Learn how Error Level Analysis works, how JPEG quantization tables behave,
                and understand the critical methodological limitations.
            </div>
            """, unsafe_allow_html=True)
            if st.button("Read Forensic Guide →", key="btn_home_abt", use_container_width=True):
                navigate("About ELA")

    # How it works section
    st.write("")
    st.markdown("### How It Works")
    st.markdown("""
    <div class="fv-steps-container">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px;">
            <div>
                <div class="fv-step-num">STEP 01</div>
                <div class="fv-step-title">Upload Image</div>
                <div class="fv-step-desc">
                    Provide a JPEG image in its original form to preserve authentic compression history.
                </div>
            </div>
            <div>
                <div class="fv-step-num">STEP 02</div>
                <div class="fv-step-title">Generate ELA Output</div>
                <div class="fv-step-desc">
                    Recompress the image at a known quality setting and compute amplified pixel differences.
                </div>
            </div>
            <div>
                <div class="fv-step-num">STEP 03</div>
                <div class="fv-step-title">Examine Evidence</div>
                <div class="fv-step-desc">
                    Evaluate error distribution, inspect metadata tags, and export forensic documentation.
                </div>
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    render_footer()


# ==================================================
# 10. PAGE 2: ELA FORGERY ANALYSIS
# ==================================================
elif st.session_state.page == "ELA Forgery Analysis":
    st.markdown("## ELA Forgery Analysis")
    st.caption("Compare an image with a recompressed copy to examine compression error variances across regions.")

    # Control sliders
    c_ctrl1, c_ctrl2 = st.columns(2)
    with c_ctrl1:
        quality = st.slider(
            "JPEG Recompression Quality",
            min_value=50,
            max_value=98,
            value=90,
            step=1,
            help="Quality factor for recompression. 90-95% is standard for baseline forensic inspection."
        )
    with c_ctrl2:
        scale = st.slider(
            "Brightness Amplification Scale",
            min_value=1,
            max_value=30,
            value=12,
            step=1,
            help="Multiplier to enhance subtle pixel differences for visual inspection."
        )

    # File uploader and Quick Sample Loader
    c_upload, c_sample = st.columns([3, 1], gap="medium")
    with c_upload:
        uploaded = st.file_uploader(
            "Upload a JPEG image (JPG, JPEG)",
            type=["jpg", "jpeg"],
            key="ela_file_input",
            help="Error Level Analysis requires JPEG compression to compare quantization variances."
        )
    with c_sample:
        st.write("")
        st.write("")
        if st.button("⚡ Load Forensic Sample", use_container_width=True, help="Load built-in test photograph"):
            sample_file = get_asset_path("sample_photo.jpg")
            if sample_file and os.path.exists(sample_file):
                st.session_state.loaded_sample = True
            else:
                st.warning("Sample photo not found in assets.")

    # Determine image to analyze
    target_image = None
    target_name = ""
    target_size = 0

    if uploaded is not None:
        target_image = Image.open(uploaded).convert("RGB")
        target_name = uploaded.name
        target_size = uploaded.size
    elif st.session_state.loaded_sample:
        sample_file = get_asset_path("sample_photo.jpg")
        if sample_file and os.path.exists(sample_file):
            target_image = Image.open(sample_file).convert("RGB")
            target_name = "sample_city_facade.jpg"
            target_size = os.path.getsize(sample_file)

    if target_image is not None:
        try:
            # 1. Recompress in memory at specified quality
            recompressed_buffer = BytesIO()
            target_image.save(recompressed_buffer, format="JPEG", quality=quality)
            recompressed_buffer.seek(0)
            recompressed = Image.open(recompressed_buffer).convert("RGB")

            # 2. Calculate pixel-by-pixel difference
            difference = ImageChops.difference(target_image, recompressed)

            # 3. Enhance brightness for visual inspection
            ela_image = ImageEnhance.Brightness(difference).enhance(scale)

            # 4. Compute mathematical difference statistics
            stats = ImageStat.Stat(difference)
            mean_diff = sum(stats.mean) / 3.0
            max_diff = max(stats.extrema[i][1] for i in range(3))

            # 5. Save ELA image to bytes for export
            ela_out_buffer = BytesIO()
            ela_image.save(ela_out_buffer, format="PNG")
            ela_bytes = ela_out_buffer.getvalue()

            # 6. Store in session state for persistent reports
            st.session_state.analysis = {
                "name": target_name,
                "width": target_image.width,
                "height": target_image.height,
                "size": target_size,
                "quality": quality,
                "scale": scale,
                "mean": mean_diff,
                "maximum": max_diff,
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC"),
                "ela_bytes": ela_bytes
            }

            st.write("")
            st.markdown("### Analysis Metrics")
            m1, m2, m3, m4 = st.columns(4)
            m1.metric("Width", f"{target_image.width} px")
            m2.metric("Height", f"{target_image.height} px")
            m3.metric("Mean Difference", f"{mean_diff:.2f}")
            m4.metric("Max Channel Error", f"{max_diff}")

            st.write("")
            st.markdown("### Side-by-Side Comparison")
            c_left, c_right = st.columns(2, gap="large")

            with c_left:
                st.markdown("**Original Image (RGB Baseline)**")
                st.image(target_image, use_container_width=True)

            with c_right:
                st.markdown(f"**ELA Visualization (Quality: {quality}%, Scale: {scale}×)**")
                st.image(ela_image, use_container_width=True)

            st.markdown("""
            <div class="fv-disclaimer-box">
                <strong>Forensic Interpretation Note:</strong><br>
                ELA highlights differences between an image and a recompressed version.
                Brighter areas denote regions with higher error levels relative to the recompression table.
                These differences may be useful for further investigation, but they do not independently prove image manipulation.
                Factors like high-contrast edges, fine textures, and previous multi-generation recompression naturally elevate error levels.
            </div>
            """, unsafe_allow_html=True)

            c_down, c_rep = st.columns([1, 1])
            with c_down:
                st.download_button(
                    label="↓ Download ELA Visualization (PNG)",
                    data=ela_bytes,
                    file_name=f"ela_{os.path.splitext(target_name)[0]}.png",
                    mime="image/png",
                    use_container_width=True,
                    type="primary"
                )
            with c_rep:
                if st.button("Generate Detailed Report →", use_container_width=True):
                    navigate("Analysis Reports")

        except Exception as err:
            st.error(f"Failed to process image: {err}")

    else:
        st.info("Please upload a JPEG or JPG image file above, or click '⚡ Load Forensic Sample' to begin analysis.")
        st.markdown("""
        <div class="fv-steps-container">
            <div style="font-weight: 700; font-size: 1rem; margin-bottom: 8px;">Analysis Instructions</div>
            <ul style="font-size: 0.88rem; opacity: 0.8; line-height: 1.6; margin: 0; padding-left: 20px;">
                <li><strong>Format requirement:</strong> ELA specifically targets 8×8 block discrete cosine transform (DCT) artifacts unique to JPEG compression.</li>
                <li><strong>Quality setting:</strong> Matching the image's original JPEG quality (often 85-95%) produces the cleanest baseline differences.</li>
                <li><strong>Brightness enhancement:</strong> Raw mathematical differences are small (0-15 intensity values); amplification makes patterns human-inspectable.</li>
            </ul>
        </div>
        """, unsafe_allow_html=True)

    render_footer()


# ==================================================
# 11. PAGE 3: IMAGE METADATA
# ==================================================
elif st.session_state.page == "Image Metadata":
    st.markdown("## Image Metadata Inspector")
    st.caption("Inspect dimensions, file properties, format, and embedded EXIF forensic tags.")

    c_meta_up, c_meta_samp = st.columns([3, 1], gap="medium")
    with c_meta_up:
        file_upload = st.file_uploader(
            "Upload an image (JPG, JPEG, PNG, WEBP)",
            type=["jpg", "jpeg", "png", "webp"],
            key="meta_file_input"
        )
    with c_meta_samp:
        st.write("")
        st.write("")
        if st.button("⚡ Load Sample Photo", use_container_width=True, key="btn_meta_sample"):
            sample_file = get_asset_path("sample_photo.jpg")
            if sample_file and os.path.exists(sample_file):
                st.session_state.loaded_meta_sample = True
            else:
                st.warning("Sample photo not found in assets.")

    meta_img = None
    meta_name = ""
    meta_size = 0

    if file_upload is not None:
        meta_img = Image.open(file_upload)
        meta_name = file_upload.name
        meta_size = file_upload.size
    elif st.session_state.loaded_meta_sample:
        sample_file = get_asset_path("sample_photo.jpg")
        if sample_file and os.path.exists(sample_file):
            meta_img = Image.open(sample_file)
            meta_name = "sample_city_facade.jpg"
            meta_size = os.path.getsize(sample_file)

    if meta_img is not None:
        try:
            file_size_kb = meta_size / 1024.0

            c_prev, c_prop = st.columns([1, 1.2], gap="large")

            with c_prev:
                st.markdown("**Image Preview**")
                st.image(meta_img, use_container_width=True)

            with c_prop:
                st.markdown("**File & Structure Properties**")
                st.write(f"**Filename:** `{meta_name}`")
                st.write(f"**File Size:** `{file_size_kb:.2f} KB` ({meta_size:,} bytes)")
                st.write(f"**Dimensions:** `{meta_img.width} × {meta_img.height} pixels`")
                st.write(f"**Aspect Ratio:** `{meta_img.width / meta_img.height:.2f}:1`")
                st.write(f"**Format:** `{meta_img.format or 'Unknown'}`")
                st.write(f"**Color Mode:** `{meta_img.mode}`")

            st.write("")
            st.markdown("### Embedded EXIF Metadata")

            exif_data = meta_img.getexif()
            exif_rows = []

            if exif_data and len(exif_data) > 0:
                for tag_id, value in exif_data.items():
                    tag_name = ExifTags.TAGS.get(tag_id, f"Tag {tag_id}")
                    if isinstance(value, bytes):
                        try:
                            display_val = value.decode("utf-8", errors="ignore")
                        except Exception:
                            display_val = f"<binary data, {len(value)} bytes>"
                    else:
                        display_val = str(value)
                    exif_rows.append((tag_name, display_val))

                col_name, col_val = st.columns([1, 1.8])
                for tag_name, val in exif_rows:
                    with col_name:
                        st.markdown(f"**{tag_name}**")
                    with col_val:
                        st.markdown(f"`{val}`")

            else:
                st.info("No EXIF metadata was found in this file. Many web platforms and messaging apps strip EXIF data during upload.")

            # Generate exportable text report
            meta_report_text = f"""FORENSIVIEW - IMAGE METADATA REPORT
====================================
Timestamp: {datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")}
Filename: {meta_name}
File Size: {file_size_kb:.2f} KB ({meta_size} bytes)
Dimensions: {meta_img.width} x {meta_img.height} pixels
Format: {meta_img.format}
Color Mode: {meta_img.mode}

EXIF TAGS DETECTED: {len(exif_rows)}
------------------------------------
"""
            if exif_rows:
                for t_name, val in exif_rows:
                    meta_report_text += f"{t_name}: {val}\n"
            else:
                meta_report_text += "No EXIF tags present.\n"

            st.write("")
            st.download_button(
                label="↓ Download Metadata Report (.txt)",
                data=meta_report_text,
                file_name=f"metadata_{os.path.splitext(meta_name)[0]}.txt",
                mime="text/plain",
                use_container_width=True
            )

        except Exception as err:
            st.error(f"Error reading image metadata: {err}")

    else:
        st.info("Please upload an image or load the sample photo to inspect its structural and EXIF metadata properties.")

    render_footer()


# ==================================================
# 12. PAGE 4: ANALYSIS REPORTS
# ==================================================
elif st.session_state.page == "Analysis Reports":
    st.markdown("## Forensic Analysis Reports")
    st.caption("Review, document, and export findings from your active session.")

    current_analysis = st.session_state.analysis

    if current_analysis:
        st.markdown(f"### Latest Analysis: `{current_analysis['name']}`")

        # Report overview summary
        r1, r2, r3 = st.columns(3)
        r1.metric("Analyzed At", current_analysis.get("timestamp", "Recent"))
        r2.metric("Resolution", f"{current_analysis['width']} × {current_analysis['height']}")
        r3.metric("Mean Error Level", f"{current_analysis['mean']:.2f}")

        st.write("")
        c_left, c_right = st.columns([1, 1], gap="large")

        with c_left:
            st.markdown("**Session Parameters & Metrics**")
            st.markdown(f"""
            - **Analyzed File:** `{current_analysis['name']}`
            - **Original Dimensions:** `{current_analysis['width']} × {current_analysis['height']} px`
            - **Original File Size:** `{current_analysis['size'] / 1024:.2f} KB`
            - **Recompression Quality:** `{current_analysis['quality']}%`
            - **Brightness Enhancement:** `{current_analysis['scale']}×`
            - **Mean Pixel Difference:** `{current_analysis['mean']:.2f}`
            - **Max Channel Difference:** `{current_analysis['maximum']}`
            """)

            st.markdown("""
            <div class="fv-disclaimer-box" style="margin-top: 18px;">
                <strong>Session Context:</strong><br>
                This report reflects the most recent analysis run within this active session.
                Error Level Analysis is an observational methodology and must be corroborated by metadata inspection and contextual source verification.
            </div>
            """, unsafe_allow_html=True)

        with c_right:
            st.markdown("**Generated ELA Visualization**")
            st.image(current_analysis["ela_bytes"], use_container_width=True)

        # Text Report Content
        report_content = f"""==================================================
FORENSIVIEW - DIGITAL IMAGE FORENSICS REPORT
==================================================
Report Generated: {current_analysis.get('timestamp', 'Current Session')}
Subject Filename: {current_analysis['name']}

IMAGE PROPERTIES
--------------------------------------------------
Dimensions:         {current_analysis['width']} x {current_analysis['height']} pixels
File Size:          {current_analysis['size']} bytes ({current_analysis['size'] / 1024:.2f} KB)

ELA COMPUTATION PARAMETERS
--------------------------------------------------
Recompression Quality: {current_analysis['quality']} %
Brightness Scale:      {current_analysis['scale']} x

DIFFERENCE METRICS
--------------------------------------------------
Mean Pixel Difference:     {current_analysis['mean']:.4f}
Max Channel Difference:    {current_analysis['maximum']} (scale 0-255)

FORENSIC INTERPRETATION NOTES
--------------------------------------------------
Error Level Analysis (ELA) identifies discrepancies in compression
artifacts by subtracting a newly compressed copy from the original image.
High-frequency details, text, and hard edges naturally produce higher
differences than smooth, uniform gradients.

Cautionary Assessment:
Differences highlighted by ELA do not definitively prove forgery.
They suggest areas with differing compression histories or high local
entropy that merit closer forensic verification.
==================================================
ForensiView Forensic Workspace · Academic Engineering Project
"""

        st.write("")
        c_down_txt, c_down_img = st.columns(2)

        with c_down_txt:
            st.download_button(
                label="↓ Download Text Forensic Report (.txt)",
                data=report_content,
                file_name=f"forensiview_report_{os.path.splitext(current_analysis['name'])[0]}.txt",
                mime="text/plain",
                use_container_width=True,
                type="primary"
            )

        with c_down_img:
            st.download_button(
                label="↓ Download Processed ELA Image (.png)",
                data=current_analysis["ela_bytes"],
                file_name=f"forensiview_ela_{os.path.splitext(current_analysis['name'])[0]}.png",
                mime="image/png",
                use_container_width=True
            )

    else:
        st.info("No analysis has been performed yet in this session.")
        st.write("To generate a forensic report, upload a JPEG image in the ELA Forgery Analysis workspace.")
        if st.button("Open ELA Forgery Analysis →", type="primary"):
            navigate("ELA Forgery Analysis")

    render_footer()


# ==================================================
# 13. PAGE 5: ABOUT ELA
# ==================================================
elif st.session_state.page == "About ELA":
    st.markdown("## Understanding Error Level Analysis")
    st.caption("Theoretical foundation, mechanics, and forensic methodology of Error Level Analysis (ELA).")

    st.markdown("""
    <div class="fv-disclaimer-box" style="margin-bottom: 24px;">
        <strong>Error Level Analysis (ELA)</strong> is a forensic observation technique that visualizes
        differences in compression error across an image. JPEG encoding divides images into 8×8 pixel blocks
        and applies lossy Discrete Cosine Transform (DCT) quantization. When an image is modified and re-saved,
        manipulated regions often exhibit a different compression generation and error rate compared to unaltered areas.
    </div>
    """, unsafe_allow_html=True)

    c1, c2 = st.columns(2, gap="large")

    with c1:
        st.markdown("### How ELA Works")
        st.markdown("""
        1. **Baseline Ingestion:** The original candidate JPEG image is loaded without re-encoding.
        2. **Controlled Recompression:** A temporary copy is saved at a specified quality level (typically 90-95%) using standardized JPEG quantization tables.
        3. **Difference Calculation:** The recompressed copy is subtracted from the original candidate on a channel-by-channel basis (`|original - recompressed|`).
        4. **Amplification:** The raw differences (typically values between 0 and 15 out of 255) are multiplied by an enhancement scale so patterns are visible to human investigators.
        """)

        st.markdown("### What Patterns Might Indicate")
        st.markdown("""
        - **Uniform Error Distribution:** In an authentic, uniformly compressed photo, areas of similar texture and edge density typically exhibit consistent error brightness.
        - **Inconsistent Brightness:** A spliced element from another source or an edited region may compress at a different rate, appearing noticeably brighter or darker than neighboring regions of comparable texture.
        - **Higher Frequency Edge Energy:** High-contrast boundaries naturally retain higher quantization error.
        """)

    with c2:
        st.markdown("### Critical Limitations")
        st.markdown("""
        - **Edges vs. Splicing:** Sharp transitions, text, and contrasting edges will naturally appear bright in ELA, even in 100% authentic photos.
        - **Repeated Recompression:** Every time a JPEG is saved, quantization degrades. Multiple re-saves can flatten error variance across the image.
        - **Not a Single-Button Proof:** ELA provides visual leads for investigation; it cannot independently prove that an image has been manipulated.
        - **AI & Modern Synthetics:** Deepfakes or AI-generated images that are rendered and saved as single-pass JPEGs may show uniform error levels across the entire frame.
        """)

        st.markdown("### Recommended Forensic Workflow")
        st.markdown("""
        1. **Preserve Original Artifacts:** Never perform ELA on screenshots or social media downloads when camera originals are accessible.
        2. **Inspect EXIF Metadata First:** Check camera make, firmware, exposure, and editing software signatures.
        3. **Compare Similar Texture Regions:** Only compare suspected areas to known authentic areas with similar frequency and texture characteristics.
        4. **Document Parameters:** Always record the exact recompression quality and brightness enhancement used.
        """)

    render_footer()
