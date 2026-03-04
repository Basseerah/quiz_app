/**
 * POST /api/quiz/generate
 * Generate quiz questions using Wikipedia content + AI
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { fetchWikipediaContent, fetchWikipediaExtract } from '@/services/wikipedia';
import { generateQuizQuestions } from '@/services/aiGenerator';

export async function POST(request: NextRequest) {
    try {
        // Authenticate user
        let user;
        try {
            user = requireAuth(request);
        } catch {
            return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
        }

        const body = await request.json();
        const { topic, difficulty = 'medium', numQuestions = 5 } = body;

        // Input validation
        if (!topic) {
            return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
        }

        const cleanTopic = topic.trim().slice(0, 100);
        const validNum = Math.min(Math.max(parseInt(numQuestions) || 5, 3), 20);

        console.log(`[Quiz] Generating ${validNum} questions on "${cleanTopic}" for user ${user.userId}`);

        // Step 1: Fetch Wikipedia content
        let content = '';
        let wikiData = null;

        try {
            const [summary, extract] = await Promise.all([
                fetchWikipediaContent(cleanTopic),
                fetchWikipediaExtract(cleanTopic),
            ]);

            wikiData = summary;
            content = extract || summary?.extract || '';

            if (!content || content.length < 100) {
                content = `${cleanTopic} is an important subject with various aspects and applications.`;
            }
        } catch (wikiError) {
            console.error('[Quiz] Wikipedia fetch error:', wikiError);
            content = `${cleanTopic} is a topic studied across multiple disciplines.`;
        }

        // Step 2: Generate quiz questions using AI (with fallback)
        const { questions, source: aiSource } = await generateQuizQuestions(
            cleanTopic,
            content,
            validNum,
            difficulty as 'easy' | 'medium' | 'hard'
        );

        return NextResponse.json({
            success: true,
            topic: cleanTopic,
            difficulty,
            questions,
            metadata: {
                wikiTitle: wikiData?.title || cleanTopic,
                aiSource,
                generatedAt: new Date().toISOString(),
            },
        });
    } catch (error) {
        console.error('[Quiz/Generate]', error);
        return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 });
    }
}
