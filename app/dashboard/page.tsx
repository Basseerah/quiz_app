'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import StatCard from '@/components/StatCard';
import QuizGenerator from '@/components/QuizGenerator';

export default function DashboardPage() {
    const { token } = useAuth();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (!token) return;
        fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json()).then(d => d.success && setStats(d.stats));
    }, [token]);

    return (
        <div className="space-y-6">
            <h1 className="font-sora font-bold text-3xl gradient-text">Dashboard</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Level" value={`Lv.${stats?.level || 1}`} glowColor="cyan" />
                <StatCard label="Accuracy" value={`${stats?.accuracy || 0}%`} glowColor="purple" />
                <StatCard label="Done" value={stats?.totalQuestions || 0} glowColor="pink" />
                <StatCard label="Streak" value={stats?.streak || 0} glowColor="green" />
            </div>
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <QuizGenerator />
                </div>
                <div className="glass-card p-6">
                    <h3 className="font-sora font-semibold mb-4">Activities</h3>
                    <p className="text-xs text-slate-400">Complete quizzes to unlock growth charts.</p>
                </div>
            </div>
        </div>
    );
}
