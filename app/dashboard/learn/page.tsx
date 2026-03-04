'use client';
import React from 'react';
import QuizGenerator from '@/components/QuizGenerator';

export default function LearnPage() {
    return (
        <div className="space-y-8 animate-fade-in">
            <h1 className="font-sora font-bold text-3xl text-white">Knowledge Hub</h1>
            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <p className="text-slate-400 leading-relaxed">
                        Access our neural network to expand your awareness across any subject. Use the generator to start a discovery session immediately.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="glass-card p-6 border-white/5">
                            <h4 className="text-white font-sora font-medium text-sm mb-2">Science</h4>
                            <p className="text-[10px] text-slate-500 italic">Physics, Bio, Chemistry...</p>
                        </div>
                        <div className="glass-card p-6 border-white/5">
                            <h4 className="text-white font-sora font-medium text-sm mb-2">Technology</h4>
                            <p className="text-[10px] text-slate-500 italic">AI, Software, Hardware...</p>
                        </div>
                        <div className="glass-card p-6 border-white/5">
                            <h4 className="text-white font-sora font-medium text-sm mb-2">Arts</h4>
                            <p className="text-[10px] text-slate-500 italic">Digital, Classical, History...</p>
                        </div>
                        <div className="glass-card p-6 border-white/5">
                            <h4 className="text-white font-sora font-medium text-sm mb-2">Humanities</h4>
                            <p className="text-[10px] text-slate-500 italic">History, Philosophy...</p>
                        </div>
                    </div>
                </div>
                <QuizGenerator />
            </div>
        </div>
    );
}
