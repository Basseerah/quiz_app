/**
 * GET/POST /api/quiz/save
 * Save results or get history
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const user = requireAuth(request);
        const { topic, score, totalQuestions, difficulty } = await request.json();
        const db = getDb();
        db.prepare('INSERT INTO quizzes (userId, topic, score, totalQuestions, difficulty) VALUES (?, ?, ?, ?, ?)').run(user.userId, topic, score, totalQuestions, difficulty);
        db.prepare('UPDATE users SET totalXp = totalXp + ?, lastActiveDate = ? WHERE id = ?').run(score * 10, new Date().toISOString(), user.userId);
        return NextResponse.json({ success: true });
    } catch (e) { return NextResponse.json({ error: 'Save failed' }, { status: 500 }); }
}

export async function GET(request: NextRequest) {
    try {
        const user = requireAuth(request);
        const db = getDb();
        const quizzes = db.prepare('SELECT * FROM quizzes WHERE userId = ? ORDER BY createdAt DESC').all(user.userId);
        return NextResponse.json({ success: true, quizzes });
    } catch (e) { return NextResponse.json({ error: 'Fetch failed' }, { status: 500 }); }
}
