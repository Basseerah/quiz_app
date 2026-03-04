'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function HomeRedirect() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (isAuthenticated) {
                router.replace('/dashboard');
            } else {
                router.replace('/auth/login');
            }
        }
    }, [isLoading, isAuthenticated, router]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 animate-spin" />
            <h1 className="mt-8 font-sora font-bold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 animate-pulse">
                NeuralLearn
            </h1>
            <p className="mt-2 text-slate-500 text-sm">Aligning your universe...</p>
        </div>
    );
}
