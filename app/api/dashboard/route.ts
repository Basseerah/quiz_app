/**
 * GET /api/dashboard
 * Aggregates all user stats, recent history, and performance
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const user = requireAuth(request);
        const db = getDb();

        const stats = db.prepare(`
            SELECT 
                COUNT(*) as totalQuizzes,
                SUM(totalQuestions) as totalQuestions,
                AVG(score * 100.0 / totalQuestions) as accuracy,
                COUNT(DISTINCT topic) as topicsExplored,
                u.streak, u.level, u.totalXp
            FROM quizzes q
            JOIN users u ON u.id = q.userId
            WHERE q.userId = ?
        `).get(user.userId);

        const recentQuizzes = db.prepare('SELECT * FROM quizzes WHERE userId = ? ORDER BY createdAt DESC LIMIT 5').all(user.userId);

        return NextResponse.json({
            success: true,
            stats: stats || { level: 1, accuracy: 0, streak: 0, totalQuestions: 0, totalQuizzes: 0, topicsExplored: 0, totalXp: 0 },
            recentQuizzes
        });
    } catch (e) { return NextResponse.json({ error: 'Dashboard failed' }, { status: 500 }); }
}
