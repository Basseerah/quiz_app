'use client';
import { AuthProvider } from '@/contexts/AuthContext';
import HomeRedirect from '@/components/HomeRedirect';

export default function Home() {
    return (
        <AuthProvider>
            <HomeRedirect />
        </AuthProvider>
    );
}
