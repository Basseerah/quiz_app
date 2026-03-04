/**
 * POST /api/auth/register
 * Register a new user with bcrypt password hashing
 */
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password, name } = body;

        // Basic validation
        if (!email || !password || !name) {
            return NextResponse.json({ error: 'Email, password, and name are required' }, { status: 400 });
        }

        const db = getDb();

        // Check if user exists
        const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
        if (existingUser) {
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert new user
        const result = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)').run(
            email.toLowerCase(),
            hashedPassword,
            name
        );

        const userId = Number(result.lastInsertRowid);
        const token = signToken({ userId, email: email.toLowerCase() });

        return NextResponse.json({
            success: true,
            user: { id: userId, email: email.toLowerCase(), name },
            token
        }, { status: 201 });

    } catch (error) {
        console.error('[Auth/Register]', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
