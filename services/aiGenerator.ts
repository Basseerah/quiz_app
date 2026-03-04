/**
 * AI Generator Service
 * Integrates Gemini API with a robust fallback system
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function generateQuizQuestions(topic: string, content: string, count: number, difficulty: string) {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
      Create exactly ${count} multiple choice questions about "${topic}" based on this text: "${content.slice(0, 3000)}".
      Difficulty: ${difficulty}.
      Return ONLY a JSON array in this format:
      [{"question": "...", "options": ["...", "...", "...", "..."], "correctAnswer": "..."}]
    `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleaned = text.replace(/```json|```/g, '').trim();
        return { questions: JSON.parse(cleaned), source: 'gemini' };
    } catch (error) {
        console.warn('[AI] Fallback triggered:', error);
        return fallbackGenerator(topic, content, count);
    }
}

function fallbackGenerator(topic: string, content: string, count: number) {
    const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 30);
    const questions = sentences.slice(0, count).map(s => ({
        question: `Regarding ${topic}: ${s.trim()}?`,
        options: ['True', 'False', 'Possibly', 'Unknown'],
        correctAnswer: 'True'
    }));
    return { questions, source: 'fallback' };
}
