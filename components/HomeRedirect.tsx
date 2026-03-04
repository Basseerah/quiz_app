'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function HomeRedirect() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            router.replace(isAuthenticated ? '/dashboard' : '/auth/login');
        }
    }, [isAuthenticated, isLoading, router]);

    return (
        <div className="min-h-screen flex items-center justify-center animate-fade-in">
            <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center animate-float"
                    style={{ background: 'linear-gradient(135deg, #00c4cc, #7c3aed)', boxShadow: '0 0 40px rgba(0, 196, 204, 0.4)' }}>🧠</div>
                <div className="text-center">
                    <p className="font-sora font-bold text-lg text-white">NeuralLearn</p>
                    <p className="text-slate-400 text-xs mt-1">Authenticating session...</p>
                </div>
            </div>
        </div>
    );
}
