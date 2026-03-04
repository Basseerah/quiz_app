# NeuralLearn – AI Learning Universe 🧠

> **Production-ready AI-powered Quiz Generator SaaS** with a futuristic dark dashboard UI

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003b57)](https://sqlite.org/)

---

## ✨ Features

- 🤖 **AI Quiz Generation** — Gemini AI generates questions from any topic
- 📚 **Wikipedia Integration** — Fetches real content from Wikipedia's public API
- 🔐 **JWT Authentication** — Secure login/register with bcrypt password hashing
- 📊 **Progress Tracking** — Skill map, accuracy stats, quiz history
- 🎯 **Interactive Quiz** — Timer, progress bar, instant feedback
- 💎 **Premium Dark UI** — Glassmorphism, neon cyan/purple, smooth animations

---

## 🚀 Quick Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Edit `.env.local`:
```env
JWT_SECRET=your_long_random_secret_here
GEMINI_API_KEY=your_gemini_api_key_here    # Get free: https://aistudio.google.com/
```

### 3. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🗄️ Database Schema

Included tables for **users**, **quizzes**, and **quiz_questions** with relational integrity and streak tracking logic.

---

## 📁 Historical Project Core
The following legacy folders are preserved in the root for compatibility:
- `backend/`: Legacy Python logic.
- `frontend/`: Original UI research files.

---

Built with ❤️ for a high-end portfolio.
