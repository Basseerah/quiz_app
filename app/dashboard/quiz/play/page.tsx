'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QuizPlayer from '@/components/QuizPlayer';

export default function QuizPlayPage() {
    const router = useRouter();
    const [quizData, setQuizData] = useState<any>(null);

    useEffect(() => {
        const data = sessionStorage.getItem('current_quiz');
        if (!data) {
            router.replace('/dashboard');
            return;
        }
        try {
            setQuizData(JSON.parse(data));
        } catch (e) {
            router.replace('/dashboard');
        }
    }, [router]);

    if (!quizData) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => router.back()}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors"
                >
                    ← Back
                </button>
                <div>
                    <h1 className="font-sora font-bold text-2xl text-white capitalize">{quizData.topic}</h1>
                    <p className="text-xs text-slate-400">Knowledge Assessment Mode</p>
                </div>
            </div>

            <QuizPlayer
                topic={quizData.topic}
                difficulty={quizData.difficulty}
                questions={quizData.questions}
                onComplete={() => {
                    sessionStorage.removeItem('current_quiz');
                }}
            />
        </div>
    );
}
