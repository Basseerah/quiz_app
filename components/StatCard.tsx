'use client';
import React from 'react';

export default function StatCard({ label, value, glowColor = 'cyan' }: { label: string; value: string | number; glowColor?: string }) {
    return (
        <div className="glass-card p-4 relative group hover:scale-[1.02]">
            <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-sora font-bold text-white mt-1">{value}</p>
            <div className={`absolute -bottom-px left-8 right-8 h-px bg-${glowColor}-400/50 shadow-[0_0_15px_#00f5ff]`} />
        </div>
    );
}
