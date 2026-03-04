/**
 * AI Quiz Generator Service
 * Integrates Google Gemini 1.5-Flash + Rule-based Fallback
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export interface GeneratedQuestion {
    question: string;
    options: string[];
    correctAnswer: string;
}

export interface QuizGenerationResult {
    questions: GeneratedQuestion[];
    source: 'ai' | 'fallback';
}

/**
 * Main entrance: Generates quiz questions from topic and content
 */
export async function generateQuizQuestions(
    topic: string,
    content: string,
    numQuestions: number = 5,
    difficulty: 'easy' | 'medium' | 'hard' = 'medium'
): Promise<QuizGenerationResult> {
    // Try Gemini AI first if configured
    if (GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here') {
        try {
            console.log('[AI] Generating questions via Gemini...');
            const aiQuestions = await generateWithGemini(topic, content, numQuestions, difficulty);
            if (aiQuestions && aiQuestions.length >= 3) {
                return { questions: aiQuestions, source: 'ai' };
            }
        } catch (error) {
            console.error('[AI] Gemini AI generation error:', error);
        }
    } else {
        console.log('[AI] Gemini API key not configured, using fallback');
    }

    // Use fallback rule-based generator
    console.log('[AI] Using fallback rule-based generator');
    const fallbackQuestions = generateWithFallback(topic, content, numQuestions);
    return {
        questions: fallbackQuestions.slice(0, numQuestions),
        source: 'fallback'
    };
}

/**
 * AI Generation using Google Gemini 1.5-Flash
 */
async function generateWithGemini(
    topic: string,
    content: string,
    numQuestions: number,
    difficulty: string
): Promise<GeneratedQuestion[] | null> {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Generate a ${difficulty} difficulty quiz about "${topic}" based on this context: "${content.slice(0, 5000)}".
Generate exactly ${numQuestions} multiple-choice questions.

Output ONLY a JSON array in this EXACT format:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "The exact same string as the correct option"
  }
]
    `.trim();

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Handle markdown wrappers
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        const jsonStr = jsonMatch ? jsonMatch[0] : text;

        return JSON.parse(jsonStr) as GeneratedQuestion[];
    } catch (e) {
        console.error('[AI] Failed to parse Gemini response:', e);
        return null;
    }
}

/**
 * Rule-based fallback generator (extracts key facts and builds MCQ)
 */
function generateWithFallback(topic: string, content: string, count: number): GeneratedQuestion[] {
    const sentences = content
        .replace(/\n+/g, ' ')
        .split(/[.!?]\s+/)
        .filter(s => s.length > 20);

    const questions: GeneratedQuestion[] = [];

    // Pass 1: Fact extraction
    for (const sentence of sentences) {
        if (questions.length >= count) break;
        const bridge = sentence.match(/\s(is|was|are|were|represents|refers to|used for|located in)\s/i);
        if (bridge) {
            const index = bridge.index!;
            const part1 = sentence.slice(0, index).trim();
            const part2 = sentence.slice(index + bridge[0].length).trim();

            if (part1.length > 2 && part1.length < 50 && part2.length > 5) {
                const distractors = sentences
                    .filter(s => s !== sentence)
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 3)
                    .map(s => s.slice(0, 50));

                const options = Array.from(new Set([part2.slice(0, 60), ...distractors])).sort(() => 0.5 - Math.random()).slice(0, 4);
                if (options.length < 4) options.push("None of the above", "Developing further", "Experimental state");

                questions.push({
                    question: `Regarding ${topic}, ${part1} ${bridge[0].trim()}...`,
                    options: options.slice(0, 4),
                    correctAnswer: part2.slice(0, 60).trim()
                });
            }
        }
    }

    // Pass 2: Fill remaining with generic questions if needed
    const genericTemplates = [
        { q: "What is a primary characteristic of {topic}?", a: "Multidisciplinary significance", d: ["Absolute simplicity", "Immediate expiration", "Non-existence"] },
        { q: "How is {topic} typically categorized?", a: "As a complex system of study", d: ["A static observation", "A minor footnote", "An invalid concept"] },
        { q: "Why is {topic} important for modern study?", a: "It provides essential foundational context", d: ["It has no relevance", "It has been fully replaced", "It is strictly theoretical"] },
        { q: "Which domain is most closely associated with {topic}?", a: "Its respective scientific field", d: ["Random speculation", "Unrelated folklore", "Isolated events"] },
        { q: "What best describes the evolution of {topic}?", a: "Continuous adaptive growth", d: ["Stagnant decline", "Sudden disappearance", "Fixed state"] }
    ];

    while (questions.length < count) {
        const template = genericTemplates[questions.length % genericTemplates.length];
        questions.push({
            question: template.q.replace("{topic}", topic),
            options: [template.a, ...template.d].sort(() => 0.5 - Math.random()),
            correctAnswer: template.a
        });
    }

    return questions;
}
