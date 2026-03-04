'use client';
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function QuizGenerator({ onGenerate }: { onGenerate?: (data: any) => void }) {
    const { token } = useAuth();
    const router = useRouter();
    const [topic, setTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [difficulty, setDifficulty] = useState('medium');

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        setIsGenerating(true);
        try {
            const res = await fetch('/api/quiz/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ topic: topic.trim(), difficulty, numQuestions: 5 })
            });
            const data = await res.json();
            if (onGenerate) onGenerate(data);
            else {
                sessionStorage.setItem('current_quiz', JSON.stringify(data));
                router.push('/dashboard/quiz/play');
            }
        } catch (e) { console.error(e); } finally { setIsGenerating(false); }
    };

    return (
        <div className="glass-card p-6">
            <h3 className="font-sora font-semibold text-white mb-4">Quick Generator</h3>
            <div className="space-y-4">
                <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Topic (e.g. Physics, History...)"
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none text-white focus:border-cyan-400"
                />
                <select
                    value={difficulty} onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none active:bg-[#020817]"
                >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                </select>
                <button
                    onClick={handleGenerate} disabled={isGenerating}
                    className="w-full py-4 rounded-2xl bg-gradient-cyan-purple font-bold text-[#020817] shadow-[0_0_20px_#00f5ff]"
                >
                    {isGenerating ? 'Analyzing Knowledge...' : 'Deploy AI Questions'}
                </button>
            </div>
        </div>
    );
}
