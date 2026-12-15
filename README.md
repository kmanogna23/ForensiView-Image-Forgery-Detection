# 🔍 ForensiView – Image Forgery Detection System

**ForensiView** is a Python-based web application designed to analyze digital images and identify potential image manipulations using Error Level Analysis (ELA) and EXIF metadata inspection. It provides users with visual analysis and forensic insights to help assess the authenticity of digital images.

## 📌 Project Overview

With the increasing use of digital images, image manipulation and forgery have become major concerns. ForensiView provides a simple and interactive platform to examine images, identify suspicious regions, inspect image metadata, and generate forensic analysis reports.

The application uses image processing techniques to highlight possible inconsistencies that may indicate image editing or manipulation.

## ✨ Key Features

- **Error Level Analysis (ELA):** Highlights differences in image compression levels to identify potentially manipulated regions.
- **Image Metadata Analysis:** Extracts available EXIF metadata and image properties.
- **Image Forgery Assessment:** Helps users examine suspicious areas and possible signs of manipulation.
- **Forensic Report Generation:** Generates a report containing the image analysis results.
- **Interactive Web Interface:** Simple and user-friendly interface built with Streamlit.
- **Light and Dark Themes:** Provides theme customization for a better user experience.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Core programming language |
| Streamlit | Web application development |
| Pillow (PIL) | Image processing and manipulation |
| Error Level Analysis (ELA) | Image compression analysis |
| EXIF | Image metadata inspection |

## ⚙️ Project Workflow

1. Upload an image through the application.
2. The system processes the uploaded image.
3. Error Level Analysis (ELA) is performed to highlight compression inconsistencies.
4. Available EXIF metadata and image properties are extracted.
5. Analysis results are displayed through the web interface.
6. A forensic analysis report is generated.

## 📂 Project Structure

```text
ForensiView/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
└── assets/
    ├── forensic_hero_bg.jpg
    └── sample_photo.jpg
```

*Additional project files and modules may be included depending on the implementation.*

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/ForensiView-Image-Forgery-Detection.git
```

### 2. Navigate to the Project Directory

```bash
cd ForensiView-Image-Forgery-Detection
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python -m streamlit run app.py
```

### 5. Open in Browser

The application will be available at:
localhost and public 
```text
http://localhost:8501

https://forensiview-image-forensics.ai.studio/
```

## 🎯 Project Objective

The main objective of ForensiView is to provide an accessible image analysis platform that helps users investigate potential digital image manipulations through visual compression analysis and metadata inspection.

## 🔮 Future Enhancements

- Integration of AI/ML-based image forgery detection.
- Advanced image manipulation localization.
- Detection of AI-generated images.
- Enhanced forensic analysis and reporting capabilities.
- Support for additional image formats and analysis techniques.

## ⚠️ Disclaimer

ForensiView is an image analysis and forensic assistance tool. Error Level Analysis and metadata inspection can indicate potential inconsistencies but cannot conclusively prove whether an image is forged. Results should be interpreted carefully and supported by additional forensic techniques when necessary.

## 👩‍💻 Developed By

**ForensiView – Image Forgery Detection System**

Manogna

Developed using Python and Streamlit.
