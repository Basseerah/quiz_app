'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Brain, Target, Compass, Award } from 'lucide-react';

export default function SkillsPage() {
    const { token } = useAuth();
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        if (!token) return;
        fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json()).then(d => d.success && setData(d));
    }, [token]);

    const stats = data?.stats;
    const topicMastery = data?.topicMastery || [];

    return (
        <div className="space-y-10 animate-fade-in pb-12">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-400/20 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-400/10">
                    <Compass className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="font-sora font-bold text-3xl text-white">Neural Skill Map</h1>
                    <p className="text-slate-500 text-sm">Visualize your cognitive expansion across disciplines</p>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Topic Breakdown */}
                <div className="md:col-span-2 space-y-6">
                    <h3 className="font-sora font-semibold text-white flex items-center gap-2">
                        <Brain className="w-5 h-5 text-purple-400" />
                        Discipline Distribution
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                        {topicMastery.length > 0 ? topicMastery.map((topic: any, i: number) => (
                            <div key={i} className="glass-card p-6 hover:border-cyan-400/20 group transition-all">
                                <div className="flex justify-between items-start mb-4">
                                    <h4 className="text-sm font-bold text-white capitalize truncate pr-4">{topic.name}</h4>
                                    <span className="text-[10px] font-bold text-cyan-400 uppercase">{Math.round(topic.mastery)}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-3">
                                    <div
                                        className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-1000"
                                        style={{ width: `${topic.mastery}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                                    <span>{topic.attempts} Attempt{topic.attempts !== 1 ? 's' : ''}</span>
                                    <span className={topic.mastery >= 80 ? 'text-green-400' : 'text-slate-600'}>
                                        {topic.mastery >= 80 ? 'Master' : 'Learning'}
                                    </span>
                                </div>
                            </div>
                        )) : (
                            <div className="col-span-2 py-20 text-center glass-card">
                                <p className="text-xs text-slate-500 uppercase tracking-widest">No cognitive data mapped yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Cognitive Level Card */}
                <div className="space-y-6">
                    <h3 className="font-sora font-semibold text-white flex items-center gap-2">
                        <Target className="w-5 h-5 text-pink-400" />
                        Apex Profile
                    </h3>

                    <div className="glass-card p-8 text-center bg-gradient-to-br from-cyan-400/5 to-purple-600/10 border-cyan-400/10 relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-400/10 blur-[50px]" />
                        <div className="relative z-10">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 mx-auto flex items-center justify-center text-4xl mb-6 shadow-2xl shadow-cyan-400/20 border-4 border-white/5 font-sora font-extrabold text-white">
                                {stats?.level || 1}
                            </div>
                            <h2 className="font-sora font-bold text-2xl text-white mb-2">Architect</h2>
                            <p className="text-xs text-slate-400 uppercase tracking-widest mb-8">{stats?.totalXp || 0} Total XP</p>

                            <div className="space-y-4 pt-6 border-t border-white/5">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter">
                                    <span className="text-slate-500">Global Mastery</span>
                                    <span className="text-cyan-400">{stats?.accuracy || 0}%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-cyan-400" style={{ width: `${stats?.accuracy || 0}%` }} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-purple-600/10 flex items-center justify-center text-purple-400">
                            <Award className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Rank Progress</p>
                            <p className="text-xs text-white">Next Evolution: 500 XP</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

