'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function HistoryPage() {
    const { token } = useAuth();
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        if (!token) return;
        fetch('/api/quiz/save', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json()).then(d => d.success && setHistory(d.quizzes));
    }, [token]);

    return (
        <div className="space-y-6">
            <h1 className="font-sora font-bold text-3xl text-white">Quiz History</h1>
            <div className="glass-card overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-xs text-slate-400 uppercase tracking-wider">
                        <tr>
                            <th className="p-4">Topic</th>
                            <th className="p-4">Difficulty</th>
                            <th className="p-4 text-center">Score</th>
                            <th className="p-4 text-right">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                        {history.length > 0 ? history.map(q => (
                            <tr key={q.id} className="hover:bg-white/[0.02]">
                                <td className="p-4 font-medium text-white capitalize">{q.topic}</td>
                                <td className="p-4 text-slate-400">{q.difficulty}</td>
                                <td className="p-4 text-center font-bold text-cyan-400">{q.score}/{q.totalQuestions}</td>
                                <td className="p-4 text-right text-slate-500 text-xs">{new Date(q.createdAt).toLocaleDateString()}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan={4} className="p-10 text-center text-slate-500">No quizzes taken yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
