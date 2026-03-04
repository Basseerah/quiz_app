'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function HistoryPage() {
    const { token } = useAuth();
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        if (!token) return;
        fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json()).then(d => d.success && setHistory(d.recentQuizzes || []));
    }, [token]);

    return (
        <div className="space-y-6 animate-fade-in">
            <h1 className="font-sora font-bold text-3xl text-white">Quiz History</h1>
            <div className="glass-card overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-white/[0.02] border-b border-white/5">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Topic</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Difficulty</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Score</th>
                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {history.map((item) => (
                            <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                                <td className="px-6 py-4 text-sm text-white font-medium capitalize">{item.topic}</td>
                                <td className="px-6 py-4">
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${item.difficulty === 'hard' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
                                        }`}>
                                        {item.difficulty}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm font-sora font-bold text-white">
                                    {item.score} <span className="text-slate-600">/ {item.totalQuestions}</span>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {history.length === 0 && (
                    <div className="py-20 text-center text-slate-500">No data records found in your nexus.</div>
                )}
            </div>
        </div>
    );
}
