'use client';
import React, { useState } from 'react';
import QuizGenerator from '@/components/QuizGenerator';
import QuizPlayer from '@/components/QuizPlayer';

export default function QuizMode() {
    const [quiz, setQuiz] = useState<any>(null);

    return (
        <div className="space-y-6">
            <h1 className="font-sora font-bold text-3xl gradient-text">Quiz Mode</h1>
            <div className="grid lg:grid-cols-2 gap-8">
                <div>
                    <QuizGenerator onGenerate={setQuiz} />
                </div>
                <div>
                    {quiz ? (
                        <QuizPlayer topic={quiz.topic} questions={quiz.questions} />
                    ) : (
                        <div className="glass-card p-10 text-center h-full flex flex-col items-center justify-center">
                            <div className="text-4xl mb-4 opacity-50">🔭</div>
                            <p className="text-slate-400">Generate a quiz to start your assessment!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
