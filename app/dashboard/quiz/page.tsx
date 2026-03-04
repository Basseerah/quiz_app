'use client';
import React from 'react';
import QuizGenerator from '@/components/QuizGenerator';

export default function QuizModePage() {
    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col gap-2">
                <h1 className="font-sora font-bold text-3xl text-white">Quiz Mode</h1>
                <p className="text-slate-400">Specify your parameters to generate a targeted assessment.</p>
            </div>

            <div className="max-w-2xl">
                <QuizGenerator />
            </div>

            <div className="glass-card p-8 border-white/5">
                <h3 className="font-sora font-semibold text-white mb-4">How it works</h3>
                <div className="grid sm:grid-cols-3 gap-6">
                    <div>
                        <div className="w-8 h-8 rounded-lg bg-cyan-400/10 flex items-center justify-center text-cyan-400 font-bold mb-3">1</div>
                        <p className="text-xs text-slate-300 font-medium mb-1">Enter Topic</p>
                        <p className="text-[10px] text-slate-500 italic">Anything from "Quantum Physics" to "Bakery Items".</p>
                    </div>
                    <div>
                        <div className="w-8 h-8 rounded-lg bg-purple-600/10 flex items-center justify-center text-purple-400 font-bold mb-3">2</div>
                        <p className="text-xs text-slate-300 font-medium mb-1">AI Synthesis</p>
                        <p className="text-[10px] text-slate-500 italic">We fetch Wikipedia data and synthesize questions via Gemini AI.</p>
                    </div>
                    <div>
                        <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400 font-bold mb-3">3</div>
                        <p className="text-xs text-slate-300 font-medium mb-1">Test & Sync</p>
                        <p className="text-[10px] text-slate-500 italic">Answer questions to earn XP and update your global Skill Map.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
