'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
}

interface QuizPlayerProps {
    topic: string;
    difficulty: string;
    questions: Question[];
    onComplete?: (score: number, total: number) => void;
}

export default function QuizPlayer({ topic, difficulty, questions, onComplete }: QuizPlayerProps) {
    const { token } = useAuth();
    const router = useRouter();

    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);
    const [answers, setAnswers] = useState<any[]>([]);
    const [startTime] = useState(Date.now());

    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    const handleAnswer = useCallback(
        (answer: string) => {
            if (isAnswered) return;
            setSelectedAnswer(answer);
            setIsAnswered(true);

            const isCorrect = answer === currentQuestion.correctAnswer;
            if (isCorrect) setScore((s) => s + 1);

            setAnswers((prev) => [
                ...prev,
                {
                    question: currentQuestion.question,
                    options: currentQuestion.options,
                    correctAnswer: currentQuestion.correctAnswer,
                    userAnswer: answer,
                    isCorrect,
                },
            ]);
        },
        [isAnswered, currentQuestion]
    );

    useEffect(() => {
        if (isAnswered || isCompleted) return;
        if (timeLeft <= 0) {
            handleAnswer('');
            return;
        }

        const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
        return () => clearTimeout(timer);
    }, [timeLeft, isAnswered, isCompleted, handleAnswer]);

    const handleNext = async () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex((i) => i + 1);
            setSelectedAnswer(null);
            setIsAnswered(false);
            setTimeLeft(30);
        } else {
            setIsCompleted(true);
            const timeTaken = Math.floor((Date.now() - startTime) / 1000);

            // Save result to server
            try {
                await fetch('/api/quiz/save', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        topic,
                        difficulty,
                        score,
                        totalQuestions: questions.length,
                        timeTaken,
                        questions: answers,
                    }),
                });
            } catch (err) {
                console.error('Failed to save quiz results');
            }

            if (onComplete) onComplete(score, questions.length);
        }
    };

    if (isCompleted) {
        return (
            <div className="glass-card p-12 text-center animate-fade-in">
                <div className="w-24 h-24 rounded-full bg-cyan-400/20 flex items-center justify-center mx-auto mb-8 border border-cyan-400/40 shadow-lg shadow-cyan-400/20">
                    <span className="text-4xl text-cyan-400">✨</span>
                </div>
                <h1 className="font-sora font-bold text-4xl text-white mb-2">Universe Synced</h1>
                <p className="text-slate-400 text-sm mb-12 capitalize">{topic} Knowledge Upload Complete</p>

                <div className="grid grid-cols-2 gap-6 mb-12">
                    <div className="p-6 rounded-3xl bg-white/[0.04] border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Score Access</p>
                        <p className="text-3xl font-sora font-bold text-white">{score} <span className="text-slate-600">/ {questions.length}</span></p>
                    </div>
                    <div className="p-6 rounded-3xl bg-white/[0.04] border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Accuracy Grade</p>
                        <p className="text-3xl font-sora font-bold text-white">{Math.round((score / questions.length) * 100)}%</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex-1 h-14 bg-white/5 border border-white/10 rounded-2xl text-white font-semibold hover:bg-white/10 transition-all duration-300"
                    >
                        Exit Universe
                    </button>
                    <button
                        onClick={() => window.location.reload()}
                        className="flex-1 h-14 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-2xl text-white font-semibold hover:scale-[1.02] transition-all duration-300 shadow-lg shadow-cyan-400/20"
                    >
                        Retry Alignment
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Header / Info */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90">
                            <circle cx="32" cy="32" r="30" stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="none" />
                            <circle
                                cx="32" cy="32" r="30" stroke="#00f5ff" strokeWidth="4" fill="none"
                                strokeDasharray={188.4}
                                strokeDashoffset={188.4 - (188.4 * timeLeft) / 30}
                                className="transition-all duration-1000"
                            />
                        </svg>
                        <span className="absolute text-sm font-bold text-white">{timeLeft}s</span>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Question {currentIndex + 1} of {questions.length}</p>
                        <h2 className="text-lg font-semibold text-white truncate max-w-sm capitalize">{topic}</h2>
                    </div>
                </div>
                <div className="w-48 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 transition-all duration-500 shadow-[0_0_8px_#00f5ff]" style={{ width: `${progress}%` }} />
                </div>
            </div>

            {/* Question Card */}
            <div className="glass-card p-10 border-white/10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 blur-[80px]" />
                <h3 className="text-xl font-sora font-semibold text-white leading-relaxed mb-10">
                    {currentQuestion.question}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentQuestion.options.map((option, i) => {
                        let borderColor = 'border-white/5';
                        let bgColor = 'bg-white/[0.02]';
                        let textColor = 'text-slate-400';

                        if (isAnswered) {
                            if (option === currentQuestion.correctAnswer) {
                                borderColor = 'border-green-500/50';
                                bgColor = 'bg-green-500/10';
                                textColor = 'text-green-400';
                            } else if (option === selectedAnswer) {
                                borderColor = 'border-red-500/50';
                                bgColor = 'bg-red-500/10';
                                textColor = 'text-red-400';
                            }
                        } else if (selectedAnswer === option) {
                            borderColor = 'border-cyan-400/40';
                            bgColor = 'bg-cyan-400/5';
                            textColor = 'text-cyan-400';
                        }

                        return (
                            <button
                                key={i}
                                onClick={() => handleAnswer(option)}
                                disabled={isAnswered}
                                className={`group h-16 px-6 rounded-2xl border text-left flex items-center justify-between transition-all duration-300 ${borderColor} ${bgColor}`}
                            >
                                <span className={`text-sm font-medium transition-colors ${textColor}`}>
                                    {option}
                                </span>
                                <div className={`w-2 h-2 rounded-full transition-all duration-300 ${isAnswered
                                        ? (option === currentQuestion.correctAnswer ? 'bg-green-500 opacity-100' : 'opacity-0')
                                        : (selectedAnswer === option ? 'bg-cyan-400' : 'bg-white/10 group-hover:bg-white/30')
                                    }`} />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end">
                <button
                    onClick={handleNext}
                    disabled={!isAnswered}
                    className="h-14 px-10 bg-white/5 border border-cyan-400/20 rounded-2xl text-cyan-400 font-semibold text-sm hover:bg-cyan-400/10 hover:border-cyan-400/40 disabled:opacity-0 disabled:translate-x-10 transition-all duration-500 shadow-lg shadow-cyan-400/10"
                >
                    {currentIndex === questions.length - 1 ? 'Analyze Final Results →' : 'Next Discovery →'}
                </button>
            </div>
        </div>
    );
}
