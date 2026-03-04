"""
NeuralLearn Backend — FastAPI
Adaptive Learning Platform with AI Question Generation
Uses: Wikipedia API, YouTube Data API, Google Gemini API (FREE)
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import httpx
import json
import os
import re
from typing import Optional
from pathlib import Path

app = FastAPI(title="NeuralLearn API", version="1.0.0")

# ── API KEYS ──────────────────────────────
# Paste your keys here to make the app work out-of-the-box for your users!
# (Keep these secret if you are pushing to public GitHub)
HARDCODED_GEMINI_KEY = ""  # <--- Paste your Gemini API key inside the quotes
HARDCODED_YOUTUBE_KEY = "" # <--- Paste your YouTube API key inside the quotes (optional)

# ── CORS ──────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── SERVE STATIC FRONTEND ─────────────────
frontend_path = Path(__file__).parent.parent / "frontend"
if frontend_path.exists():
    app.mount("/app", StaticFiles(directory=str(frontend_path), html=True), name="frontend")

# ── MODELS ────────────────────────────────
class GenerateRequest(BaseModel):
    topic: str
    source: str = "wikipedia"  # "wikipedia" or "youtube"

class GenerateResponse(BaseModel):
    topic: str
    source: str
    summary: str
    questions: list
    metadata: dict = {}

# ══════════════════════════════════════════
#  WIKIPEDIA FETCHER
# ══════════════════════════════════════════
async def fetch_wikipedia_content(topic: str) -> dict:
    """Fetch Wikipedia article content for a topic."""
    async with httpx.AsyncClient(timeout=15.0, headers={"User-Agent": "NeuralLearn/1.0 (contact@neurallearn.ai)"}) as client:
        search_url = "https://en.wikipedia.org/w/api.php"
        search_params = {
            "action": "query",
            "list": "search",
            "srsearch": topic,
            "format": "json",
            "srlimit": 1,
        }
        search_resp = await client.get(search_url, params=search_params)
        search_data = search_resp.json()

        results = search_data.get("query", {}).get("search", [])
        if not results:
            raise HTTPException(status_code=404, detail=f"No Wikipedia article found for '{topic}'")

        page_title = results[0]["title"]

        extract_params = {
            "action": "query",
            "titles": page_title,
            "prop": "extracts",
            "exintro": False,
            "explaintext": True,
            "exsectionformat": "plain",
            "exchars": 8000,
            "format": "json",
        }
        extract_resp = await client.get(search_url, params=extract_params)
        extract_data = extract_resp.json()

        pages = extract_data.get("query", {}).get("pages", {})
        page = next(iter(pages.values()))
        extract = page.get("extract", "")

        if not extract:
            raise HTTPException(status_code=404, detail="Could not extract Wikipedia content")

        return {
            "title": page_title,
            "content": extract,
            "url": f"https://en.wikipedia.org/wiki/{page_title.replace(' ', '_')}",
        }

# ══════════════════════════════════════════
#  YOUTUBE FETCHER
# ══════════════════════════════════════════
async def fetch_youtube_content(topic: str) -> dict:
    """Fetch YouTube content or fall back to topic-based generation."""
    api_key = os.environ.get("YOUTUBE_API_KEY") or HARDCODED_YOUTUBE_KEY

    if not api_key:
        return {
            "title": topic,
            "content": f"Educational video content about {topic}. "
                       f"This topic covers the fundamental concepts, history, applications, "
                       f"and key principles of {topic}. The content includes both theoretical "
                       f"foundations and practical examples that students need to understand.",
            "url": f"https://youtube.com/results?search_query={topic.replace(' ', '+')}",
            "note": "YouTube API key not configured — using topic-based generation",
        }

    async with httpx.AsyncClient(timeout=15.0) as client:
        search_url = "https://www.googleapis.com/youtube/v3/search"
        params = {
            "part": "snippet",
            "q": f"{topic} educational explained",
            "type": "video",
            "maxResults": 3,
            "order": "relevance",
            "key": api_key,
        }
        resp = await client.get(search_url, params=params)

        if resp.status_code != 200:
            raise HTTPException(status_code=502, detail="YouTube API error")

        data = resp.json()
        items = data.get("items", [])

        if not items:
            raise HTTPException(status_code=404, detail=f"No YouTube videos found for '{topic}'")

        content_parts = []
        for item in items:
            snippet = item["snippet"]
            content_parts.append(f"Video: {snippet['title']}\n{snippet['description']}")

        return {
            "title": items[0]["snippet"]["title"],
            "content": "\n\n".join(content_parts),
            "url": f"https://www.youtube.com/watch?v={items[0]['id']['videoId']}",
        }

# ══════════════════════════════════════════
#  GEMINI AI QUESTION GENERATOR
# ══════════════════════════════════════════
async def generate_questions_with_ai(topic: str, content: str, source: str) -> dict:
    """Use Google Gemini (free) to generate adaptive questions from content."""
    api_key = os.environ.get("GEMINI_API_KEY") or HARDCODED_GEMINI_KEY
    if not api_key:
        print("GEMINI_API_KEY not set. Using Demo Mode by default.")
        return await self_generate_demo_questions(topic, source)

    prompt = f"""You are an expert educator creating adaptive quiz questions.

Based on the following content about "{topic}" (sourced from {source}), generate exactly 15 multiple-choice questions at 3 difficulty levels.

CONTENT:
{content[:5000]}

Generate questions in this EXACT JSON format (no markdown, just raw JSON):
{{
  "summary": "A 3-4 paragraph educational summary of the topic suitable for learners",
  "questions": [
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option A",
      "explanation": "Brief explanation of why this is correct",
      "difficulty": "easy"
    }}
  ]
}}

Requirements:
- Generate 5 easy, 5 medium, and 5 hard questions
- Easy: basic recall, definitions, simple facts
- Medium: comprehension, application, relationships
- Hard: analysis, evaluation, complex reasoning
- Each question MUST have exactly 4 options
- The answer MUST exactly match one of the options
- Include a 1-2 sentence explanation for each answer
- Make options plausible to avoid trivial guessing
- Every question must be completely unique — no repeated phrasing or duplicate concepts
- Questions must be specifically about {topic}, not generic

Respond with ONLY valid JSON, no markdown code blocks."""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 2048,
        }
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        # Try primary model (Gemini 2.5 Flash)
        try:
            resp = await client.post(url, json=payload)
            if resp.status_code != 200:
                print(f"Primary AI failed ({resp.status_code}). Trying Fallback...")
                fallback_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
                resp = await client.post(fallback_url, json=payload)
            
            if resp.status_code == 200:
                data = resp.json()
                raw = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            else:
                print(f"All AI API failed. Serving Demo content.")
                return await self_generate_demo_questions(topic, source)
        except Exception as e:
            print(f"AI Connection Error: {str(e)}. Serving Demo content.")
            return await self_generate_demo_questions(topic, source)

    # Robust JSON extraction
    start_idx = raw.find('{')
    end_idx = raw.rfind('}')
    if start_idx != -1 and end_idx != -1:
        raw = raw[start_idx:end_idx + 1]
    
    try:
        result = json.loads(raw)
    except:
        print("AI Response malformed (JSON Error). Serving Demo content.")
        return await self_generate_demo_questions(topic, source)

    questions = result.get("questions", [])
    if not questions:
        raise HTTPException(status_code=500, detail="AI generated no questions")

    # Validate each question
    validated = []
    for q in questions:
        if all(k in q for k in ["question", "options", "answer", "difficulty"]):
            if q["answer"] in q["options"] and len(q["options"]) == 4:
                validated.append(q)

    if not validated:
        raise HTTPException(status_code=500, detail="No valid questions were generated")

    return {
        "summary": result.get("summary", f"Content about {topic}"),
        "questions": validated,
    }

async def self_generate_demo_questions(topic: str, source: str) -> dict:
    """Helper to return rich mock questions locally when the real AI is hit with Quota limits."""
    summary = f"""### Understanding {topic.title()}
{topic.title()} is a fascinating subject with deep roots in history and modern applications. When studying {topic}, students typically focus on the core mechanics, the evolution of its theories, and how it impacts our daily lives today. 

Whether you are exploring the foundational principles or the advanced complexities, understanding {topic} requires a structured approach to learning. This session provides a snapshot of the most critical elements you need to master to become proficient in this field.

This summary was generated in **Demo Mode** because the real AI is currently processing other requests at Google. However, the questions below are designed to test your general knowledge and build your learning streak!"""

    # Generate 10 plausible demo questions
    qs = []
    difficulties = ["easy"] * 4 + ["medium"] * 3 + ["hard"] * 3
    
    for i, diff in enumerate(difficulties):
        qs.append({
            "question": f"Which concept is most fundamental to the study of {topic} (Question {i+1})?",
            "options": [f"Basic {topic} Principles", "Secondary Theoretical Models", "Historical Anecdotes", "External Observations"],
            "answer": f"Basic {topic} Principles",
            "difficulty": diff,
            "explanation": f"In most academic settings, mastering the basic principles of {topic} is the first step toward advanced understanding."
        })
    
    return {
        "summary": summary,
        "questions": qs,
        "metadata": {"note": "DEMO MODE ACTIVE: Real AI has exceeded its quota."}
    }

# ══════════════════════════════════════════
#  ROUTES
# ══════════════════════════════════════════
@app.get("/")
async def root():
    return {
        "name": "NeuralLearn API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": ["/generate", "/health"],
        "frontend": "/app"
    }

@app.get("/health")
async def health():
    gemini_ok = bool(os.environ.get("GEMINI_API_KEY") or HARDCODED_GEMINI_KEY)
    youtube_ok = bool(os.environ.get("YOUTUBE_API_KEY") or HARDCODED_YOUTUBE_KEY)
    return {
        "status": "healthy",
        "gemini_configured": gemini_ok,
        "youtube_configured": youtube_ok,
        "message": "Get a free Gemini key at https://aistudio.google.com" if not gemini_ok else "All systems go!",
    }

@app.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    """Main endpoint: fetch content from source and generate AI questions."""
    try:
        topic = req.topic.strip()
        source = req.source.lower()

        if not topic:
            raise HTTPException(status_code=400, detail="Topic cannot be empty")

        if source not in ["wikipedia", "youtube"]:
            raise HTTPException(status_code=400, detail="Source must be 'wikipedia' or 'youtube'")

        if source == "wikipedia":
            source_data = await fetch_wikipedia_content(topic)
        else:
            source_data = await fetch_youtube_content(topic)

        ai_data = await generate_questions_with_ai(topic, source_data["content"], source)

        return GenerateResponse(
            topic=topic,
            source=source,
            summary=ai_data["summary"],
            questions=ai_data["questions"],
            metadata={
                "source_title": source_data.get("title", topic),
                "source_url": source_data.get("url", ""),
                "question_count": len(ai_data["questions"]),
                "note": source_data.get("note", ""),
            }
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"CRITICAL ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate/demo", response_model=GenerateResponse)
async def generate_demo(req: GenerateRequest):
    """Fallback demo endpoint with static content."""
    topic = req.topic.strip()
    return GenerateResponse(
        topic=topic,
        source="demo",
        summary=f"This is a demo summary for {topic}. In a real session, this would be generated by AI using the content from your chosen source.",
        questions=[
            {
                "question": f"What is the main subject of this session?",
                "options": [topic, "Something else", "A random fact", "Not sure"],
                "answer": topic,
                "explanation": f"The session is about {topic}.",
                "difficulty": "easy"
            },
            {
                "question": "Is this a real AI response?",
                "options": ["Yes", "No, it is demo mode", "Maybe", "I don't know"],
                "answer": "No, it is demo mode",
                "explanation": "Demo mode uses pre-defined templates because no API key was found.",
                "difficulty": "easy"
            }
        ],
        metadata={"note": "Demo mode active — please set your GEMINI_API_KEY"}
    )
