/**
 * POST /api/quiz/save
 * Save quiz results and update user stats (XP, level, etc.)
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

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
        const { topic, difficulty, score, totalQuestions, timeTaken, questions } = body;

        // Basic validation
        if (!topic || typeof score !== 'number' || typeof totalQuestions !== 'number') {
            return NextResponse.json({ error: 'Missing quiz data' }, { status: 400 });
        }

        const db = getDb();

        // Save the quiz record
        const result = db.prepare(`
            INSERT INTO quizzes (userId, topic, difficulty, score, totalQuestions, timeTaken)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(user.userId, topic, difficulty, score, totalQuestions, timeTaken);

        const quizId = Number(result.lastInsertRowid);

        // Save question results (the options and answers)
        if (questions && questions.length > 0) {
            const insertStmt = db.prepare(`
                INSERT INTO quiz_questions (quizId, question, options, correctAnswer, userAnswer, isCorrect)
                VALUES (?, ?, ?, ?, ?, ?)
            `);
            const transaction = db.transaction((qs) => {
                for (const q of qs) {
                    insertStmt.run(
                        quizId,
                        q.question,
                        JSON.stringify(q.options),
                        q.correctAnswer,
                        q.userAnswer,
                        q.isCorrect ? 1 : 0
                    );
                }
            });
            transaction(questions);
        }

        // Update user XP and level
        const currentStats = db.prepare('SELECT totalXp, level FROM users WHERE id = ?').get(user.userId);
        if (currentStats) {
            const xpEarned = (score * 10) + (difficulty === 'hard' ? 20 : difficulty === 'medium' ? 10 : 0);
            const newXp = currentStats.totalXp + xpEarned;
            const newLevel = Math.floor(newXp / 500) + 1;

            db.prepare('UPDATE users SET totalXp = ?, level = ? WHERE id = ?').run(newXp, newLevel, user.userId);
        }

        return NextResponse.json({ success: true, xpEarned: (score * 10), quizId });

    } catch (error) {
        console.error('[Quiz/Save]', error);
        return NextResponse.json({ error: 'Failed to save quiz' }, { status: 500 });
    }
}
