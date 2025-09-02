# AI Study Buddy Hackathon Project

## Overview
This project is an AI-powered flashcard generator to help students study more effectively. It consists of a Python Flask backend and a JavaScript/HTML/CSS frontend.

- **Backend:** Flask app that uses HuggingFace's question generation API to create flashcards from study notes.
- **Frontend:** Simple web interface for inputting notes, generating, saving, and reviewing flashcards.

---

## Features
- Paste study notes and generate flashcards using AI
- Save and load flashcard sets locally
- Flip cards, reset, and review answers
- Modern UI with subscription plan showcase

---

## Folder Structure
```
backend/
    python app.py
frontend/
    index.html
    script.js
    styles.css
```

---

## Setup Instructions

### 1. Backend (Flask)
1. Install Python 3.8+
2. Install dependencies:
   ```bash
   pip install flask flask-cors requests
   ```
3. Get a HuggingFace API token:
   - Sign up at https://huggingface.co
   - Go to Settings > Access Tokens > New token (Read role)
   - Copy your token and paste it in `python app.py` as `HUGGINGFACE_API_TOKEN`
4. Run the backend:
   ```bash
   python "python app.py"
   ```
   - The backend runs on http://127.0.0.1:5000

### 2. Frontend
1. Open a terminal in the `frontend` folder.
2. Start a simple HTTP server (Python):
   ```bash
   python -m http.server 8000
   ```
   - The frontend runs on http://127.0.0.1:8000
3. Open `index.html` in your browser.

---

## Usage
1. Paste your study notes in the input box.
2. Click "Generate AI Flashcards".
3. Review, flip, and save flashcards.
4. Load saved sets anytime.

---

## Troubleshooting
- If you see "Error generating flashcards", check:
  - Backend terminal for error messages
  - API token validity
  - Internet connection (backend needs to reach HuggingFace)
  - Correct API URL: `https://api-inference.huggingface.co/models/valhalla/t5-base-qg-hl`
- For CORS errors, ensure Flask-CORS is installed and enabled.

---

## License
MIT

---

## Credits
- HuggingFace for question generation models
- Flask, Flask-CORS, Requests
- VS Code Hackathon template
