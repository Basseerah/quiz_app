# 🧠 NeuralLearn – AI Learning Universe

NeuralLearn is a premium, AI-powered SaaS platform designed to transform static knowledge into interactive cognitive challenges. By synthesizing real-world data from Wikipedia and leveraging Google's Gemini 1.5-Flash, NeuralLearn creates personalized learning paths for any topic in the known universe.

## ✨ Premium Features

- **🚀 AI Synthesis Engine**: Generates targeted quizzes on any topic using Google Gemini and Wikipedia integration.
- **📊 Neural Dashboard**: Interactive "Synthesized Growth" area charts tracking your cognitive evolution from session one.
- **🏅 Milestone System**: Dynamic badge system (Genesis, Scholar, Apex, etc.) earned through performance.
- **🗺️ Skill Map**: Detailed mastery breakdown per topic, visualizing your progress through complex disciplines.
- **💎 Glassmorphism UI**: A stunning, high-performance interface with neon gradients and smooth animations.

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Custom CSS Variables
- **AI**: Google Generative AI (Gemini 1.5-Flash)
- **Database**: SQLite (better-sqlite3) for ultra-fast local state
- **Auth**: JWT-based secure sessions with CSRF protection

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ 
- NPM or PNPM

### 2. Environment Setup
Create a `.env.local` file in the root:
```env
GEMINI_API_KEY=your_google_ai_key_here
JWT_SECRET=your_secure_random_string_here
```
*(Note: System includes a rule-based fallback if Gemini API is not configured)*

### 3. Installation
```bash
npm install
```

### 4. Launch the Nexus
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

- `/app`: Next.js 14 core routes and API endpoints.
- `/components`: Premium UI components (QuizGenerator, StatCards, Charts).
- `/lib`: Database and Auth utility functions.
- `/services`: AI and Third-party API integrations (Wikipedia, Gemini).
- `/contexts`: Global React state management.

---

*Engineered with focus by the NeuralLearn team.*
