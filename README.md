# ⬡ NeuralLearn — Adaptive Learning Platform

A full-stack adaptive learning platform that increases difficulty as users improve, visualizes skill growth over time, and uses AI to generate custom questions from Wikipedia or YouTube.

---

## 🚀 Quick Start

### 1. Set API Keys

```bash
# Required for AI question generation
export GEMINI_API_KEY=your_gemini_key_here

# Optional — enables real YouTube video content
export YOUTUBE_API_KEY=your_youtube_key_here
```

### 2. Start the Platform

```bash
chmod +x start.sh
./start.sh
```

Then open **http://localhost:8000/app** in your browser.

---

## 📁 Project Structure

```
adaptive-learning/
├── frontend/
│   ├── index.html       # Main HTML — all views (dashboard, quiz, skill map, history)
│   ├── style.css        # Dark industrial aesthetic with neon accents
│   └── app.js           # Full frontend logic, adaptive quiz engine, charts
│
├── backend/
│   ├── main.py          # FastAPI backend — content fetching + AI question generation
│   └── requirements.txt
│
├── start.sh             # One-command launcher
└── README.md
```

---

## ✨ Features

### Adaptive Difficulty
- Quiz difficulty adjusts in real-time based on performance
- 5 difficulty levels: Beginner → Easy → Medium → Hard → Expert
- Questions are filtered and weighted by current difficulty
- Level up/down thresholds: >80% accuracy to advance, <40% to decrease

### AI Question Generation
- Enter any topic → AI fetches from Wikipedia or YouTube
- Gemini generates 15 questions (5 easy, 5 medium, 5 hard)
- Each question includes 4 options + explanation
- Questions are topic-specific, not generic

### Skill Visualization
- **Line Chart**: Score and difficulty over time (up to 20 sessions)
- **Radar Chart**: Multi-topic skill map (unlocks with 2+ topics)
- **Skill Breakdown**: Per-topic progress bars with levels
- **XP System**: Daily XP bar, streak counter, global level

### Data Persistence
- All progress stored in localStorage (no account needed)
- History of all quiz sessions
- Per-topic best scores and levels

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | API info |
| `GET` | `/health` | Status + API key check |
| `POST` | `/generate` | Generate questions (requires GEMINI_API_KEY) |
| `POST` | `/generate/demo` | Demo questions (no API key needed) |

### Generate Questions Request
```json
{
  "topic": "Quantum Computing",
  "source": "wikipedia"
}
```

### Response
```json
{
  "topic": "Quantum Computing",
  "source": "wikipedia",
  "summary": "Educational summary...",
  "questions": [
    {
      "question": "What is quantum superposition?",
      "options": ["A", "B", "C", "D"],
      "answer": "A",
      "explanation": "...",
      "difficulty": "easy"
    }
  ],
  "metadata": { "source_url": "..." }
}
```

---

## 🧠 How Adaptive Learning Works

```
User answers question
        ↓
Running accuracy calculated
        ↓
  >80% correct?           <40% correct?
      ↓                        ↓
Difficulty +0.5          Difficulty -0.5
(max level 5)            (min level 1)
        ↓
Question pool re-weighted
for new difficulty
        ↓
Topic level updated
after quiz completion
```

---

## 🔑 API Keys Setup

### Google Gemini API (Required)
1. Sign up at https://aistudio.google.com/
2. Create an API key
3. `export GEMINI_API_KEY=your_key_here`

### YouTube Data API v3 (Optional)
1. Go to https://console.developers.google.com
2. Create a project → Enable "YouTube Data API v3"
3. Create credentials → API Key
4. `export YOUTUBE_API_KEY=AIza...`

Without the YouTube key, the YouTube source falls back to topic-based generation (still works, just less specific content).

---

## 🎨 Tech Stack

**Frontend**: Vanilla HTML/CSS/JS, Chart.js, Google Fonts (Syne + DM Mono + Instrument Serif)  
**Backend**: Python FastAPI, Google Gemini, HTTPX async HTTP client  
**Data Sources**: Wikipedia API (free), YouTube Data API v3 (optional)  
**AI Model**: Gemini 2.5 Flash / 1.5 Flash for question generation  
