/**
 * GET /api/dashboard
 * Fetch user stats, level, streak, and recent quiz analytics
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        // Authenticate user
        let user;
        try {
            user = requireAuth(request);
        } catch {
            return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
        }

        const db = getDb();

        // Fetch user stats
        interface UserStats { level: number; totalXp: number; streak: number; name: string; }
        const userStats = db.prepare('SELECT level, totalXp, streak, name FROM users WHERE id = ?').get(user.userId) as UserStats;
        if (!userStats) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Fetch quiz summary statistics
        interface QuizSummary { totalQuizzes: number; totalQuestions: number; totalScore: number; topicsExplored: number; }
        const quizSummary = db.prepare(`
            SELECT 
                COUNT(*) as totalQuizzes,
                SUM(totalQuestions) as totalQuestions,
                SUM(score) as totalScore,
                COUNT(DISTINCT topic) as topicsExplored
            FROM quizzes
            WHERE userId = ?
        `).get(user.userId) as QuizSummary;

        const accuracy = quizSummary?.totalQuestions > 0
            ? Math.round((quizSummary.totalScore / quizSummary.totalQuestions) * 100)
            : 0;

        // Fetch recent quizzes (last 5)
        const recentQuizzes = db.prepare(`
            SELECT id, topic, difficulty, score, totalQuestions, createdAt
            FROM quizzes
            WHERE userId = ?
            ORDER BY createdAt DESC
            LIMIT 5
        `).all(user.userId);

        // Fetch performance chart data (Full History)
        const performanceChart = db.prepare(`
            SELECT topic as name, (CAST(score AS FLOAT)/totalQuestions * 100) as score,
                   CASE WHEN difficulty = 'hard' THEN 100 WHEN difficulty = 'medium' THEN 66 ELSE 33 END as difficulty
            FROM quizzes
            WHERE userId = ?
            ORDER BY createdAt ASC
        `).all(user.userId);

        // Fetch Topic Mastery (Skill Map)
        const topicMastery = db.prepare(`
            SELECT 
                topic as name,
                AVG(CAST(score AS FLOAT)/totalQuestions * 100) as mastery,
                COUNT(*) as attempts
            FROM quizzes
            WHERE userId = ?
            GROUP BY topic
            ORDER BY mastery DESC
        `).all(user.userId);

        // Logic-based Badges
        const badges = [];
        if (quizSummary?.totalQuizzes > 0) badges.push({ id: 'genesis', label: 'Genesis', icon: '🚀', desc: 'First jump complete' });
        if (quizSummary?.topicsExplored >= 3) badges.push({ id: 'scholar', label: 'Scholar', icon: '🧠', desc: '3+ topics explored' });
        if (accuracy >= 80 && quizSummary?.totalQuizzes >= 3) badges.push({ id: 'ace', label: 'Apex', icon: '🎯', desc: 'Consistent 80%+ accuracy' });
        if (userStats.streak >= 3) badges.push({ id: 'streak', label: 'On Fire', icon: '🔥', desc: '3 day cognitive streak' });
        if (quizSummary?.totalQuestions >= 50) badges.push({ id: 'veteran', label: 'Veteran', icon: '🎖️', desc: '50+ nodes processed' });

        return NextResponse.json({
            success: true,
            stats: {
                level: userStats.level,
                totalXp: userStats.totalXp,
                streak: userStats.streak,
                accuracy,
                totalQuestions: quizSummary?.totalQuestions || 0,
                topicsExplored: quizSummary?.topicsExplored || 0
            },
            recentQuizzes,
            performanceChart,
            topicMastery,
            badges
        });

    } catch (error) {
        console.error('[Dashboard/Stats]', error);
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
