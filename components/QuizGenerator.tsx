'use client';
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

const GenerateIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
    </svg>
);

const SpinnerIcon = () => (
    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
);

const difficulties = [
    { value: 'easy', label: 'Easy', color: '#34d399' },
    { value: 'medium', label: 'Medium', color: '#f59e0b' },
    { value: 'hard', label: 'Hard', color: '#f87171' },
];

const questionCounts = [3, 5, 7, 10, 15];

export default function QuizGenerator() {
    const { token } = useAuth();
    const router = useRouter();

    const [topic, setTopic] = useState('');
    const [difficulty, setDifficulty] = useState('medium');
    const [numQuestions, setNumQuestions] = useState(5);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError('Please enter a topic');
            return;
        }
        if (!token) {
            router.push('/auth/login');
            return;
        }

        setIsGenerating(true);
        setError('');

        try {
            const res = await fetch('/api/quiz/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ topic: topic.trim(), difficulty, numQuestions }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to generate quiz');
                return;
            }

            // Store in session and navigate to quiz page
            sessionStorage.setItem('current_quiz', JSON.stringify(data));
            router.push('/dashboard/quiz/play');
        } catch {
            setError('Network error. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="glass-card p-6 border-cyan-400/10 shadow-[0_0_20px_rgba(0,245,255,0.02)]">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="font-sora font-semibold text-xl text-white">Generate Questions</h1>
                    <p className="text-xs text-slate-400 mt-1">AI-powered knowledge exploration</p>
                </div>
                <div className="px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 text-[10px] font-bold tracking-widest uppercase">
                    AI Active
                </div>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Topic or Subject</label>
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => { setTopic(e.target.value); setError(''); }}
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                        placeholder="e.g. Physics, History, Digital Art..."
                        className="w-full h-12 bg-white/[0.03] border border-white/5 rounded-xl px-4 text-white text-sm focus:outline-none focus:border-cyan-400/40 transition-all duration-300"
                    />
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Difficulty</label>
                        <div className="flex gap-2">
                            {difficulties.map((d) => (
                                <button
                                    key={d.value}
                                    onClick={() => setDifficulty(d.value)}
                                    className={`flex-1 h-10 rounded-xl text-xs font-semibold transition-all duration-300 ${difficulty === d.value
                                            ? 'bg-white/10 text-white border border-white/20'
                                            : 'bg-white/[0.02] text-slate-500 border border-white/5 hover:text-slate-300'
                                        }`}
                                >
                                    {d.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Questions</label>
                        <div className="flex gap-2">
                            {questionCounts.map((n) => (
                                <button
                                    key={n}
                                    onClick={() => setNumQuestions(n)}
                                    className={`flex-1 h-10 rounded-xl text-xs font-semibold transition-all duration-300 ${numQuestions === n
                                            ? 'bg-white/10 text-white border border-white/20'
                                            : 'bg-white/[0.02] text-slate-500 border border-white/5 hover:text-slate-300'
                                        }`}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {error && (
                    <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                        {error}
                    </p>
                )}

                <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full h-14 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-400/40 text-white font-sora font-semibold text-sm rounded-2xl flex items-center justify-center gap-3 transition-all duration-500 group shadow-lg shadow-black/20"
                >
                    {isGenerating ? (
                        <>
                            <SpinnerIcon />
                            <span className="animate-pulse">Synthesizing Context...</span>
                        </>
                    ) : (
                        <>
                            <GenerateIcon />
                            Generate Universe
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
