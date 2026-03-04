'use client';
import React from 'react';

export default function SkillMapPage() {
    return (
        <div className="space-y-6">
            <h1 className="font-sora font-bold text-3xl text-white">Skill Analysis</h1>
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glass-card p-10 flex flex-col items-center justify-center text-center">
                    <div className="w-64 h-64 rounded-full border border-cyan-400/20 flex items-center justify-center relative">
                        <div className="w-48 h-48 rounded-full border border-purple-400/20" />
                        <div className="absolute text-cyan-400 text-sm font-bold animate-pulse">MAP CALIBRATING...</div>
                    </div>
                    <p className="mt-8 text-slate-400 text-sm">Our AI is mapping your cognitive strengths across 4 domains.</p>
                </div>
                <div className="space-y-4">
                    <div className="glass-card p-6 border-l-4 border-l-cyan-400">
                        <p className="text-xs text-slate-400 mb-1">Top Skill</p>
                        <p className="font-sora font-bold text-lg text-white">Retention Specialist</p>
                    </div>
                    <div className="glass-card p-6 border-l-4 border-l-purple-400">
                        <p className="text-xs text-slate-400 mb-1">Goal</p>
                        <p className="font-sora font-bold text-lg text-white">Master AI Ethics</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
