'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import StatCard from '@/components/StatCard';
import QuizGenerator from '@/components/QuizGenerator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { LayoutDashboard, Zap, Target, History as HistoryIcon, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
    const { token } = useAuth();
    const [data, setData] = useState<any>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        if (!token) return;
        fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(d => d.success && setData(d));
    }, [token]);

    const stats = data?.stats;
    const history = data?.recentQuizzes || [];
    const chartData = data?.performanceChart || [];
    const badges = data?.badges || [];

    if (!mounted) return null;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-sora font-bold text-3xl gradient-text">Neural Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Convergence of knowledge and performance</p>
                </div>
                <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-tighter">Status: Optimal</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Level" value={`Lv.${stats?.level || 1}`} glowColor="cyan" />
                <StatCard label="Accuracy" value={`${stats?.accuracy || 0}%`} glowColor="purple" />
                <StatCard label="Done" value={stats?.totalQuestions || 0} glowColor="pink" />
                <StatCard label="Streak" value={stats?.streak || 0} glowColor="green" />
            </div>

            {/* Badges Section */}
            {badges.length > 0 && (
                <div className="glass-card p-6 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 blur-[80px]" />
                    <h3 className="font-sora font-semibold text-white mb-6 flex items-center gap-2">
                        <span className="text-cyan-400">✨</span> Earned Milestones
                    </h3>
                    <div className="flex flex-wrap gap-4">
                        {badges.map((badge: any) => (
                            <div key={badge.id} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-cyan-400/30 transition-all group relative overflow-hidden">
                                <div className="text-2xl group-hover:scale-125 transition-transform duration-500">{badge.icon}</div>
                                <div>
                                    <p className="text-xs font-bold text-white uppercase tracking-wider">{badge.label}</p>
                                    <p className="text-[10px] text-slate-500">{badge.desc}</p>
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/0 via-cyan-400/5 to-cyan-400/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Performance Chart */}
                    <div className="glass-card p-6 min-h-[350px] flex flex-col">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <TrendingUp className="w-5 h-5 text-purple-400" />
                                <h3 className="font-sora font-semibold text-white">Synthesized Growth</h3>
                            </div>
                            <select className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-slate-400 focus:outline-none">
                                <option>All-time Evolution</option>
                            </select>
                        </div>

                        <div className="w-full h-[300px] mt-4">
                            {chartData && chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart
                                        data={chartData}
                                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                                    >
                                        <defs>
                                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#bf5fff" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#bf5fff" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                        <XAxis dataKey="name" hide />
                                        <YAxis domain={[0, 100]} hide />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#020817', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                            itemStyle={{ color: '#fff', fontSize: '12px' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="score"
                                            stroke="#bf5fff"
                                            fillOpacity={1}
                                            fill="url(#colorScore)"
                                            strokeWidth={3}
                                            dot={{ r: 4, fill: '#bf5fff', strokeWidth: 2, stroke: '#020817' }}
                                            activeDot={{ r: 6, strokeWidth: 0 }}
                                            animationDuration={1000}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
                                    <div className="w-12 h-12 rounded-full border-2 border-dashed border-white/10 flex items-center justify-center">
                                        <TrendingUp className="w-6 h-6 opacity-20" />
                                    </div>
                                    <p className="text-xs">Establish more connections to visualize progress</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Generator */}
                    <QuizGenerator />
                </div>

                {/* Sidebar Content Area */}
                <div className="space-y-8">
                    {/* Recent History */}
                    <div className="glass-card p-6 flex flex-col h-full overflow-hidden">
                        <div className="flex items-center gap-3 mb-6">
                            <HistoryIcon className="w-5 h-5 text-cyan-400" />
                            <h3 className="font-sora font-semibold text-white">Recent Artifacts</h3>
                        </div>

                        <div className="space-y-4 flex-1">
                            {history.length > 0 ? history.map((quiz: any) => (
                                <div key={quiz.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all duration-300 group">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-sm font-semibold text-white truncate max-w-[120px] capitalize">{quiz.topic}</h4>
                                        <span className="text-[10px] font-bold text-cyan-400">{Math.round((quiz.score / quiz.totalQuestions) * 100)}%</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-1">
                                            {[...Array(3)].map((_, i) => (
                                                <div key={i} className={`w-1 h-3 rounded-full ${i < (quiz.difficulty === 'hard' ? 3 : quiz.difficulty === 'medium' ? 2 : 1) ? 'bg-purple-500' : 'bg-white/10'}`} />
                                            ))}
                                        </div>
                                        <span className="text-[9px] text-slate-500 uppercase tracking-widest">{new Date(quiz.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-12 text-center">
                                    <p className="text-[10px] text-slate-500 uppercase tracking-[2px]">No records found</p>
                                </div>
                            )}
                        </div>

                        <button className="mt-6 w-full py-3 rounded-xl bg-white/5 border border-white/5 text-[10px] text-slate-400 hover:text-white hover:bg-white/10 transition-all font-bold uppercase tracking-widest">
                            View Full Record
                        </button>
                    </div>

                    {/* Quick Start Tip */}
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-cyan-400/10 to-purple-600/10 border border-cyan-400/20 shadow-lg shadow-cyan-400/5">
                        <h4 className="font-sora font-bold text-white text-sm mb-2">Cognitive Pro-Tip</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            Generating quizzes with "Hard" difficulty increases XP gain by <span className="text-cyan-400 font-bold">2.5x</span>. Try it to level up faster!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
