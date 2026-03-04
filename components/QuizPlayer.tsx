'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function QuizPlayer({ topic, questions, onComplete }: { topic: string; questions: any[]; onComplete?: () => void }) {
    const { token } = useAuth();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [selected, setSelected] = useState<string | null>(null);

    const handleAnswer = (answer: string) => {
        if (selected) return;
        setSelected(answer);
        if (answer === questions[currentIndex].correctAnswer) setScore(s => s + 1);

        setTimeout(() => {
            if (currentIndex < questions.length - 1) {
                setCurrentIndex(i => i + 1);
                setSelected(null);
            } else {
                saveQuiz();
                setIsFinished(true);
            }
        }, 1200);
    };

    const saveQuiz = async () => {
        await fetch('/api/quiz/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ topic, score, totalQuestions: questions.length, difficulty: 'medium' })
        });
        if (onComplete) onComplete();
    };

    if (isFinished) return (
        <div className="glass-card p-10 text-center animate-glow-pulse glow-border-cyan">
            <h2 className="text-4xl font-sora font-extrabold text-white mb-2">Quiz Complete!</h2>
            <p className="text-cyan-400 text-6xl font-black">{Math.round((score / questions.length) * 100)}%</p>
            <p className="text-slate-400 mt-4">Successfully mastered content on {topic}.</p>
        </div>
    );

    const current = questions[currentIndex];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="glass-card p-8">
                <p className="text-xs text-cyan-400 font-bold tracking-widest uppercase mb-4">Question {currentIndex + 1} of {questions.length}</p>
                <h3 className="text-xl font-sora font-semibold text-white leading-relaxed">{current.question}</h3>
            </div>
            <div className="grid gap-3">
                {current.options.map((opt: string) => (
                    <button
                        key={opt}
                        onClick={() => handleAnswer(opt)}
                        className={`p-4 rounded-xl text-left font-medium transition-all ${selected === opt ? (opt === current.correctAnswer ? 'bg-green-500/20 border-green-500' : 'bg-red-500/20 border-red-500') : 'bg-white/5 hover:bg-white/10 border-white/10'} border`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
}
