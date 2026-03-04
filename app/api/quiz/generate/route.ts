/**
 * POST /api/quiz/generate
 * Generate quiz questions from Wikipedia content + AI
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { fetchWikipediaContent, fetchWikipediaExtract } from '@/services/wikipedia';
import { generateQuizQuestions } from '@/services/aiGenerator';

export async function POST(request: NextRequest) {
    try {
        const user = requireAuth(request);
        const { topic, difficulty = 'medium', numQuestions = 5 } = await request.json();
        const cleanTopic = topic.trim().slice(0, 100);
        let content = '';
        try {
            const [summary, extract] = await Promise.all([
                fetchWikipediaContent(cleanTopic),
                fetchWikipediaExtract(cleanTopic),
            ]);
            content = extract || summary?.extract || '';
            if (!content || content.length < 100) {
                content = `${cleanTopic} is an important subject with various aspects. It involves key concepts, principles, and methodologies.`;
            }
        } catch (wikiError) {
            console.error('[Quiz] Wikipedia fetch error:', wikiError);
            content = `${cleanTopic} encompasses various important concepts studied in academic fields.`;
        }

        const { questions, source: aiSource } = await generateQuizQuestions(cleanTopic, content, numQuestions, difficulty);
        return NextResponse.json({ success: true, topic: cleanTopic, difficulty, questions, aiSource });
    } catch (error) {
        console.error('[Quiz/Generate]', error);
        return NextResponse.json({ error: 'Failed to generate quiz.' }, { status: 500 });
    }
}
