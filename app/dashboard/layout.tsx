'use client';
import { AuthProvider } from '@/contexts/AuthContext';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <div className="flex bg-navy-950 min-h-screen">
                <Sidebar />
                <main className="flex-1 lg:ml-64 p-8">
                    <div className="max-w-6xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </AuthProvider>
    );
}
