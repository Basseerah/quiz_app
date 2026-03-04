'use client';
import React from 'react';

const topics = [
    { name: 'Physics', icon: '🌌', description: 'Quantum mechanics and relativity' },
    { name: 'History', icon: '🏛️', description: 'World events and civilisations' },
    { name: 'Biology', icon: '🧬', description: 'Genetics and human evolution' },
    { name: 'Art', icon: '🎨', description: 'Masterpieces and movements' },
];

export default function LearnPage() {
    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="font-sora font-bold text-4xl text-white">Explore Knowledge</h1>
                <p className="text-slate-400 mt-2">Choose a discipline or search any specific topic.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {topics.map(t => (
                    <div key={t.name} className="glass-card p-6 group cursor-pointer hover:border-cyan-400/40">
                        <div className="text-3xl mb-4">{t.icon}</div>
                        <h3 className="font-sora font-semibold text-white mb-2">{t.name}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">{t.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
