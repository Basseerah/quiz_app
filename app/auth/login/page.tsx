'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok) login(data.user, data.token);
            else setError(data.error);
        } catch (err) { setError('Network error'); } finally { setIsLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md glass-card p-10 glow-border-cyan animate-fade-in">
                <div className="text-center mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-cyan-purple mx-auto flex items-center justify-center mb-4 text-3xl">🧠</div>
                    <h1 className="font-sora font-bold text-3xl text-white">NeuralLearn</h1>
                    <p className="text-slate-400 mt-2 text-sm">Enter the AI Knowledge Base</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-400 ml-1 uppercase">Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="user@neural.com" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-cyan-400 text-white outline-none" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-400 ml-1 uppercase">Password Access</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-cyan-400 text-white outline-none" />
                    </div>
                    {error && <p className="text-red-400 text-xs text-center font-medium bg-red-400/10 p-2 rounded-xl border border-red-400/20">{error}</p>}
                    <button type="submit" disabled={isLoading} className="w-full py-4 rounded-2xl bg-gradient-cyan-purple font-bold text-[#020817] shadow-[0_0_20px_#00f5ff] hover:scale-[1.01] transition-all">
                        {isLoading ? 'Decrypting...' : 'Authenticate'}
                    </button>
                </form>
                <p className="text-center text-slate-500 mt-8 text-sm">New researcher? <Link href="/auth/register" className="text-cyan-400 font-bold hover:underline">Register Level 1 Account</Link></p>
            </div>
        </div>
    );
}
