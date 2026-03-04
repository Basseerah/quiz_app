import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();
        const db = getDb();
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return NextResponse.json({ error: 'Invalid identification credentials' }, { status: 401 });
        }
        const token = signToken({ userId: user.id, email: user.email });
        return NextResponse.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (e) { return NextResponse.json({ error: 'Auth failure' }, { status: 500 }); }
}
