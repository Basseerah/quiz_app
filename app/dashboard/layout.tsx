'use client';
import React from 'react';
import Sidebar from '@/components/Sidebar';
import { AuthProvider } from '@/contexts/AuthContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <div className="flex h-screen bg-[#020817] text-slate-100 selection:bg-cyan-500/30">
                <Sidebar />
                <main className="flex-1 lg:ml-64 overflow-y-auto overflow-x-hidden p-6 lg:p-10 animate-fade-in relative">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-600/10 blur-[150px] -z-10 rounded-full" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] -z-10 rounded-full" />
                    <div className="max-w-7xl mx-auto">{children}</div>
                </main>
            </div>
        </AuthProvider>
    );
}
