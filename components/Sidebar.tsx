'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', href: '/dashboard' },
        { id: 'learn', label: 'Learn', href: '/dashboard/learn' },
        { id: 'quiz', label: 'Quiz Mode', href: '/dashboard/quiz' },
        { id: 'skills', label: 'Skill Map', href: '/dashboard/skills' },
        { id: 'history', label: 'History', href: '/dashboard/history' },
    ];

    const isActive = (href: string) => pathname === href || pathname.startsWith(href);

    const SidebarContent = () => (
        <div className="flex flex-col h-full py-6 px-4 text-white">
            <div className="flex items-center gap-3 px-2 mb-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-cyan-purple flex items-center justify-center animate-glow-pulse shadow-[0_0_20px_#00f5ff]">🧠</div>
                <div className="font-sora font-bold text-sm tracking-tight text-white">NeuralLearn</div>
            </div>
            <nav className="flex-1 space-y-1">
                {navItems.map((item) => (
                    <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`nav-item px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${isActive(item.href) ? 'active bg-white/10 text-cyan-400' : 'text-slate-400 hover:bg-white/5'}`}
                    >
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>
            {user && (
                <div className="mt-auto p-4 glass-card">
                    <p className="text-xs font-medium truncate">{user.name}</p>
                    <button onClick={logout} className="text-[10px] text-red-400 hover:text-red-300 transition-colors mt-2">Sign Out →</button>
                </div>
            )}
        </div>
    );

    return (
        <>
            <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="fixed top-4 left-4 z-50 lg:hidden p-2 glass-card">Menu</button>
            {isMobileOpen && <div className="fixed inset-0 z-30 lg:hidden bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />}
            <aside className={`fixed h-screen w-64 z-40 transition-transform duration-300 bg-[#020817] border-r border-white/5 lg:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <SidebarContent />
            </aside>
        </>
    );
}
