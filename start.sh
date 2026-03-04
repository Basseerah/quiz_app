#!/usr/bin/env bash
# ══════════════════════════════════════════
#  NeuralLearn — Start Script
# ══════════════════════════════════════════
set -e

echo ""
echo "  ⬡  NeuralLearn — Adaptive Learning Platform"
echo "  ─────────────────────────────────────────────"
echo ""

# Check for Python
if ! command -v python3 &> /dev/null; then
    echo "  ✗  Python 3 is required. Please install it."
    exit 1
fi

cd "$(dirname "$0")/backend"

# Install dependencies
echo "  → Installing dependencies..."
pip install -r requirements.txt -q

# Check API key
if [ -z "$GEMINI_API_KEY" ]; then
    echo ""
    echo "  ⚠  GEMINI_API_KEY not set."
    echo "     AI question generation will use demo mode."
    echo "     Set it with: export GEMINI_API_KEY=your_key_here"
    echo ""
fi

if [ -z "$YOUTUBE_API_KEY" ]; then
    echo "  ℹ  YOUTUBE_API_KEY not set (optional)."
    echo "     YouTube source will use topic-based generation."
    echo ""
fi

echo "  → Starting backend on http://localhost:8000"
echo "  → Frontend served at http://localhost:8000/app"
echo "  → Press Ctrl+C to stop"
echo ""

uvicorn main:app --reload --host 0.0.0.0 --port 8000
