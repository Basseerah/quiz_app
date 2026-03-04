'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name }),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to register');
                setLoading(false);
                return;
            }

            login(data.user, data.token);
        } catch (err) {
            setError('Something went wrong. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-navy-950 items-center justify-center p-6">
            <div className="glass-card w-full max-w-md p-8 sm:p-10 border-white/10 shadow-2xl relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/5 blur-[80px]" />
                <div className="text-center mb-10">
                    <h1 className="font-sora font-bold text-3xl text-white">Join the Universe</h1>
                    <p className="text-slate-400 text-sm mt-2">Establish your neural profile</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Identity Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full h-12 bg-white/[0.03] border border-white/5 rounded-xl px-4 text-white text-sm focus:outline-none focus:border-cyan-400/40 transition-all duration-300"
                            placeholder="Alex Smith"
                            required
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Nexus Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full h-12 bg-white/[0.03] border border-white/5 rounded-xl px-4 text-white text-sm focus:outline-none focus:border-cyan-400/40 transition-all duration-300"
                            placeholder="user@neurallearn.ai"
                            required
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Key Phrase</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full h-12 bg-white/[0.03] border border-white/5 rounded-xl px-4 text-white text-sm focus:outline-none focus:border-cyan-400/40 transition-all duration-300"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {error && (
                        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-14 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-600/40 text-white font-sora font-bold text-sm rounded-2xl flex items-center justify-center gap-3 transition-all duration-500 shadow-lg shadow-black/20"
                    >
                        {loading ? 'Establishing Nexus...' : 'Establish Profile'}
                    </button>
                </form>

                <p className="text-center text-xs text-slate-500 mt-8">
                    Already a nexus member? <Link href="/auth/login" className="text-cyan-400 hover:underline">Authenticate</Link>
                </p>
            </div>
        </div>
    );
}
