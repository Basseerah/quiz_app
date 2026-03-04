import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const { email, password, name } = await request.json();
        const db = getDb();
        const hashed = await bcrypt.hash(password, 12);
        try {
            const res = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)').run(email, hashed, name);
            const token = signToken({ userId: res.lastInsertRowid, email });
            return NextResponse.json({ success: true, token, user: { id: res.lastInsertRowid, email, name } }, { status: 201 });
        } catch (dbError) {
            return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
        }
    } catch (e) { return NextResponse.json({ error: 'Registration failed' }, { status: 500 }); }
}
