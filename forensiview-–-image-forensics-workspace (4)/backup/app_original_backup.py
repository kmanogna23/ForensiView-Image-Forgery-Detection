import streamlit as st
from PIL import Image, ImageChops, ImageEnhance, ImageStat, ExifTags
from io import BytesIO
import html
import base64
import os
from datetime import datetime

# --------------------------------------------------
# PAGE CONFIGURATION
# --------------------------------------------------
st.set_page_config(
    page_title="ForensiView – Image Forensics Workspace",
    page_icon="🔍",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --------------------------------------------------
# SESSION STATE INITIALIZATION
# --------------------------------------------------
if "page" not in st.session_state:
    st.session_state.page = "Home"

if "analysis" not in st.session_state:
    st.session_state.analysis = None

if "metadata_report" not in st.session_state:
    st.session_state.metadata_report = None

# Helper to find hero background image
def load_hero_bg_base64():
    candidate_paths = [
        os.path.join("assets", "forensic_hero_bg.jpg"),
        os.path.join("public", "assets", "forensic_hero_bg.jpg"),
        os.path.join("src", "assets", "images", "forensic_hero_bg.jpg"),
    ]
    for path in candidate_paths:
        if os.path.exists(path):
            try:
                with open(path, "rb") as f:
                    data = base64.b64encode(f.read()).decode("utf-8")
                    return f"data:image/jpeg;base64,{data}"
            except Exception:
                pass
    return None

hero_bg_b64 = load_hero_bg_base64()
hero_bg_css = f"""
    background-image: linear-gradient(135deg, rgba(11, 20, 38, 0.92) 0%, rgba(15, 23, 42, 0.82) 55%, rgba(30, 41, 59, 0.70) 100%), url('{hero_bg_b64}');
    background-size: cover;
    background-position: center;
""" if hero_bg_b64 else """
    background: linear-gradient(135deg, #0B1426 0%, #111E38 50%, #1A284A 100%);
"""

# --------------------------------------------------
# STREAMLIT THEME-COMPATIBLE CSS
# Supports both Streamlit Light and Dark modes using
# CSS variables and balanced dark-forensics defaults.
# --------------------------------------------------
st.markdown(f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

html, body, [class*="css"], .stApp {{
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}}

.block-container {{
    max-width: 1320px;
    padding-top: 2rem;
    padding-bottom: 3.5rem;
}}

/* Typography */
h1, h2, h3, h4, h5, h6 {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-weight: 700 !important;
    letter-spacing: -0.02em !important;
}}

/* Sidebar Styling */
[data-testid="stSidebar"] {{
    border-right: 1px solid rgba(148, 163, 184, 0.15);
}}

.fv-brand-wrapper {{
    padding: 6px 0 14px 0;
}}

.fv-brand-title {{
    font-size: 1.25rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    display: flex;
    align-items: center;
    gap: 8px;
}}

.fv-brand-sub {{
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.65;
    margin-top: 3px;
}}

/* Sidebar Navigation Buttons */
[data-testid="stSidebar"] .stButton > button {{
    width: 100%;
    text-align: left !important;
    justify-content: flex-start !important;
    border-radius: 8px !important;
    font-size: 0.88rem !important;
    font-weight: 500 !important;
    padding: 9px 12px !important;
    min-height: 40px !important;
    border: 1px solid transparent !important;
    transition: all 0.15s ease-in-out !important;
}}

[data-testid="stSidebar"] .stButton > button:hover {{
    background: rgba(99, 102, 241, 0.12) !important;
    border-color: rgba(99, 102, 241, 0.25) !important;
}}

[data-testid="stSidebar"] .stButton > button[kind="primary"] {{
    background: rgba(99, 102, 241, 0.18) !important;
    color: #818CF8 !important;
    border-color: rgba(129, 140, 248, 0.4) !important;
    font-weight: 600 !important;
}}

/* Hero Section */
.fv-hero-card {{
    {hero_bg_css}
    border: 1px solid rgba(129, 140, 248, 0.25);
    border-radius: 16px;
    padding: 44px 38px;
    margin-bottom: 2rem;
    color: #F8FAFC;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25);
    position: relative;
    overflow: hidden;
}}

.fv-hero-card::after {{
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 280px;
    height: 100%;
    background: radial-gradient(circle at top right, rgba(56, 189, 248, 0.12), transparent 70%);
    pointer-events: none;
}}

.fv-hero-kicker {{
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #38BDF8;
    margin-bottom: 8px;
}}

.fv-hero-title {{
    font-size: clamp(1.8rem, 3.5vw, 2.6rem);
    font-weight: 800;
    line-height: 1.15;
    color: #FFFFFF !important;
    margin: 4px 0 14px 0;
    letter-spacing: -0.03em;
}}

.fv-hero-desc {{
    font-size: 1.02rem;
    line-height: 1.6;
    color: #CBD5E1;
    max-width: 680px;
    margin-bottom: 0;
}}

/* Feature Cards */
.fv-card {{
    background: var(--secondary-background-color, rgba(30, 41, 59, 0.5));
    border: 1px solid rgba(148, 163, 184, 0.16);
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 12px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: transform 0.15s ease, border-color 0.15s ease;
}}

.fv-card:hover {{
    border-color: rgba(99, 102, 241, 0.45);
    transform: translateY(-2px);
}}

.fv-card-icon {{
    font-size: 1.5rem;
    margin-bottom: 12px;
    display: inline-block;
}}

.fv-card-title {{
    font-size: 1.05rem;
    font-weight: 700;
    margin-bottom: 6px;
}}

.fv-card-desc {{
    font-size: 0.88rem;
    line-height: 1.55;
    opacity: 0.75;
    margin-bottom: 14px;
}}

/* Workflow Steps */
.fv-steps-container {{
    background: var(--secondary-background-color, rgba(30, 41, 59, 0.3));
    border: 1px solid rgba(148, 163, 184, 0.15);
    border-radius: 14px;
    padding: 24px 28px;
    margin-top: 1.5rem;
    margin-bottom: 2rem;
}}

.fv-step-num {{
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.8rem;
    font-weight: 600;
    color: #38BDF8;
    margin-bottom: 4px;
}}

.fv-step-title {{
    font-weight: 700;
    font-size: 0.96rem;
    margin-bottom: 4px;
}}

.fv-step-desc {{
    font-size: 0.84rem;
    opacity: 0.75;
    line-height: 1.45;
}}

/* Disclaimers & Notes */
.fv-disclaimer-box {{
    background: rgba(30, 41, 59, 0.45);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 10px;
    padding: 14px 18px;
    font-size: 0.86rem;
    line-height: 1.5;
    margin: 1.2rem 0;
}}

/* Metric Numbers */
[data-testid="stMetricValue"] {{
    font-family: 'JetBrains Mono', monospace !important;
    font-size: 1.45rem !important;
}}

/* Footer */
.fv-footer {{
    border-top: 1px solid rgba(148, 163, 184, 0.18);
    margin-top: 40px;
    padding-top: 20px;
    display: flex;
    justify-content: space-between;
    font-size: 0.78rem;
    opacity: 0.65;
}}
</style>
""", unsafe_allow_html=True)


# --------------------------------------------------
# NAVIGATION CONTROLLER
# --------------------------------------------------
def navigate(target_page):
    st.session_state.page = target_page
    st.rerun()


# --------------------------------------------------
# SIDEBAR
# --------------------------------------------------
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

    # Session Status indicator (non-obtrusive)
    if st.session_state.analysis:
        st.markdown(f"""
        <div style="font-size: 0.8rem; padding: 10px; border-radius: 8px; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.2);">
            <div style="font-weight: 600; color: #38BDF8;">Active Session</div>
            <div style="opacity: 0.8; word-break: break-all; margin-top: 2px;">{html.escape(st.session_state.analysis['name'])}</div>
        </div>
        """, unsafe_allow_html=True)
    else:
        st.caption("No image analyzed in this session.")

    st.caption("ForensiView · Academic Digital Forensics")


# --------------------------------------------------
# FOOTER COMPONENT
# --------------------------------------------------
def render_footer():
    st.markdown("""
    <div class="fv-footer">
        <div><strong>ForensiView</strong> — Digital Image Forensics Workspace</div>
        <div>Academic Engineering Project · For Investigation & Research</div>
    </div>
    """, unsafe_allow_html=True)


# --------------------------------------------------
# PAGE 1: HOME
# --------------------------------------------------
if st.session_state.page == "Home":
    st.markdown("""
    <div class="fv-hero-card">
        <div class="fv-hero-kicker">Digital Image Forensics</div>
        <h1 class="fv-hero-title">ForensiView</h1>
        <div style="font-size: 1.2rem; font-weight: 600; color: #38BDF8; margin-bottom: 10px;">
            Investigate Images. Discover the Details.
        </div>
        <p class="fv-hero-desc">
            Explore image compression differences and metadata to support the investigation
            of potentially manipulated images using digital-forensics techniques.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Primary Action
    c_btn1, c_btn2, c_sp = st.columns([1.2, 1.2, 2])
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
        st.markdown("""
        <div class="fv-card">
            <div>
                <div class="fv-card-icon">◈</div>
                <div class="fv-card-title">ELA Forgery Analysis</div>
                <div class="fv-card-desc">
                    Examine compression differences by comparing an image with a recompressed version.
                    Identify regions where compression error levels deviate.
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        if st.button("Open ELA Analysis", key="btn_card_ela", use_container_width=True):
            navigate("ELA Forgery Analysis")

        st.write("")

        st.markdown("""
        <div class="fv-card">
            <div>
                <div class="fv-card-icon">▤</div>
                <div class="fv-card-title">Image Metadata</div>
                <div class="fv-card-desc">
                    Inspect image dimensions, file properties, format, and available EXIF metadata
                    including capture hardware, software signatures, and timestamps.
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        if st.button("Inspect Metadata", key="btn_card_meta", use_container_width=True):
            navigate("Image Metadata")

    with col2:
        st.markdown("""
        <div class="fv-card">
            <div>
                <div class="fv-card-icon">▧</div>
                <div class="fv-card-title">Analysis Reports</div>
                <div class="fv-card-desc">
                    Review the latest analysis from your current session and download
                    the structured text report and processed ELA output.
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        if st.button("View Reports", key="btn_card_report", use_container_width=True):
            navigate("Analysis Reports")

        st.write("")

        st.markdown("""
        <div class="fv-card">
            <div>
                <div class="fv-card-icon">ⓘ</div>
                <div class="fv-card-title">Understanding ELA</div>
                <div class="fv-card-desc">
                    Learn how Error Level Analysis works, how JPEG quantization tables behave,
                    and understand the critical methodological limitations of the technique.
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        if st.button("Read ELA Guide", key="btn_card_about", use_container_width=True):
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


# --------------------------------------------------
# PAGE 2: ELA FORGERY ANALYSIS
# --------------------------------------------------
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
            help="Quality factor for recompression. 90-95 is standard for ELA analysis."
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

    # File uploader
    uploaded = st.file_uploader(
        "Upload a JPEG image (JPG, JPEG)",
        type=["jpg", "jpeg"],
        key="ela_file_input",
        help="Error Level Analysis requires JPEG compression to compare quantization variances."
    )

    if uploaded is not None:
        try:
            # 1. Load original image
            original = Image.open(uploaded).convert("RGB")

            # 2. Recompress in memory at specified quality
            recompressed_buffer = BytesIO()
            original.save(recompressed_buffer, format="JPEG", quality=quality)
            recompressed_buffer.seek(0)
            recompressed = Image.open(recompressed_buffer).convert("RGB")

            # 3. Calculate pixel-by-pixel difference
            difference = ImageChops.difference(original, recompressed)

            # 4. Enhance brightness for visual inspection
            ela_image = ImageEnhance.Brightness(difference).enhance(scale)

            # 5. Compute mathematical difference statistics
            stats = ImageStat.Stat(difference)
            mean_diff = sum(stats.mean) / 3.0
            max_diff = max(stats.extrema[i][1] for i in range(3))

            # 6. Save ELA image to bytes for export
            ela_out_buffer = BytesIO()
            ela_image.save(ela_out_buffer, format="PNG")
            ela_bytes = ela_out_buffer.getvalue()

            # 7. Store in session state for persistent reports
            st.session_state.analysis = {
                "name": uploaded.name,
                "width": original.width,
                "height": original.height,
                "size": uploaded.size,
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
            m1.metric("Width", f"{original.width} px")
            m2.metric("Height", f"{original.height} px")
            m3.metric("Mean Difference", f"{mean_diff:.2f}")
            m4.metric("Max Channel Error", f"{max_diff}")

            st.write("")
            st.markdown("### Side-by-Side Comparison")
            c_left, c_right = st.columns(2, gap="large")

            with c_left:
                st.markdown("**Original Image**")
                st.image(original, use_container_width=True)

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
                    file_name=f"ela_{os.path.splitext(uploaded.name)[0]}.png",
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
        st.info("Please upload a JPEG or JPG image file above to begin analysis.")
        st.markdown("""
        <div class="fv-steps-container">
            <div style="font-weight: 700; font-size: 1rem; margin-bottom: 8px;">Analysis Instructions</div>
            <ul style="font-size: 0.88rem; opacity: 0.8; line-height: 1.6; margin: 0; padding-left: 20px;">
                <li><strong>Format requirement:</strong> ELA specifically targets 8x8 block discrete cosine transform (DCT) artifacts unique to JPEG compression.</li>
                <li><strong>Quality setting:</strong> Matching the image's original JPEG quality (often 85-95) produces the cleanest baseline differences.</li>
                <li><strong>Brightness enhancement:</strong> Raw mathematical differences are small (0-15 intensity values); amplification makes patterns human-inspectable.</li>
            </ul>
        </div>
        """, unsafe_allow_html=True)

    render_footer()


# --------------------------------------------------
# PAGE 3: IMAGE METADATA
# --------------------------------------------------
elif st.session_state.page == "Image Metadata":
    st.markdown("## Image Metadata Inspector")
    st.caption("Inspect dimensions, file properties, format, and embedded EXIF forensic tags.")

    file_upload = st.file_uploader(
        "Upload an image (JPG, JPEG, PNG, WEBP)",
        type=["jpg", "jpeg", "png", "webp"],
        key="meta_file_input"
    )

    if file_upload is not None:
        try:
            img = Image.open(file_upload)
            file_size_kb = file_upload.size / 1024.0

            c_prev, c_prop = st.columns([1, 1.2], gap="large")

            with c_prev:
                st.markdown("**Image Preview**")
                st.image(img, use_container_width=True)

            with c_prop:
                st.markdown("**File & Structure Properties**")
                st.write(f"**Filename:** `{file_upload.name}`")
                st.write(f"**File Size:** `{file_size_kb:.2f} KB` ({file_upload.size:,} bytes)")
                st.write(f"**Dimensions:** `{img.width} × {img.height} pixels`")
                st.write(f"**Aspect Ratio:** `{img.width / img.height:.2f}:1`")
                st.write(f"**Format:** `{img.format or 'Unknown'}`")
                st.write(f"**Color Mode:** `{img.mode}`")

            st.write("")
            st.markdown("### Embedded EXIF Metadata")

            exif_data = img.getexif()
            exif_rows = []

            if exif_data and len(exif_data) > 0:
                for tag_id, value in exif_data.items():
                    tag_name = ExifTags.TAGS.get(tag_id, f"Tag {tag_id}")
                    # Clean display of complex/binary values
                    if isinstance(value, bytes):
                        try:
                            display_val = value.decode("utf-8", errors="ignore")
                        except Exception:
                            display_val = f"<binary data, {len(value)} bytes>"
                    else:
                        display_val = str(value)
                    exif_rows.append((tag_name, display_val))

                # Display organized metadata table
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
Filename: {file_upload.name}
File Size: {file_size_kb:.2f} KB ({file_upload.size} bytes)
Dimensions: {img.width} x {img.height} pixels
Format: {img.format}
Color Mode: {img.mode}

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
                file_name=f"metadata_{os.path.splitext(file_upload.name)[0]}.txt",
                mime="text/plain",
                use_container_width=True
            )

        except Exception as err:
            st.error(f"Error reading image metadata: {err}")

    else:
        st.info("Please upload an image to inspect its structural and EXIF metadata properties.")

    render_footer()


# --------------------------------------------------
# PAGE 4: ANALYSIS REPORTS
# --------------------------------------------------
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
                This report reflects the most recent analysis run within this Streamlit session.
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


# --------------------------------------------------
# PAGE 5: ABOUT ELA
# --------------------------------------------------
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
