'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name })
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
                    <h1 className="font-sora font-bold text-3xl text-white">Create Account</h1>
                    <p className="text-slate-400 mt-2 text-sm">Join the NeuralLearn Collective</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Full Name" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-cyan-400 text-white outline-none" />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Email Address" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-cyan-400 text-white outline-none" />
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Create Password" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-cyan-400 text-white outline-none" />
                    {error && <p className="text-red-400 text-xs text-center font-medium bg-red-400/10 p-2 rounded-xl border border-red-400/20">{error}</p>}
                    <button type="submit" disabled={isLoading} className="w-full py-4 rounded-2xl bg-gradient-cyan-purple font-bold text-[#020817] shadow-[0_0_20px_#00f5ff]">
                        {isLoading ? 'Processing...' : 'Register Level 1 Account'}
                    </button>
                </form>
                <p className="text-center text-slate-500 mt-8 text-sm">Already a researcher? <Link href="/auth/login" className="text-cyan-400 font-bold hover:underline">Authenticate Here</Link></p>
            </div>
        </div>
    );
}
