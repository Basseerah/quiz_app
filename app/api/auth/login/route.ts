/**
 * POST /api/auth/login
 * User login with bcrypt password verification
 */
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // Basic validation
        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        const db = getDb();
        const user = db.prepare('SELECT id, email, password, name FROM users WHERE email = ?').get(email.toLowerCase());

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
        }

        const token = signToken({ userId: user.id, email: user.email });

        return NextResponse.json({
            success: true,
            user: { id: user.id, email: user.email, name: user.name },
            token
        });

    } catch (error) {
        console.error('[Auth/Login]', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
