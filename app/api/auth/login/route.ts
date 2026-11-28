import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession,verifyPassword } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
const input=z.object({username:z.string().min(1).max(32),password:z.string().min(1)});
export async function POST(req:Request){if(!validOrigin(req))return fail('Origin tidak diizinkan',403);
    try{const parsed=input.safeParse(await req.json());if(!parsed.success)return fail('Masukkan username dan password');const [user]=await db.select().from(users).where(eq(users.username,parsed.data.username.trim().toLowerCase())).limit(1);
        if(!user||!verifyPassword(parsed.data.password,user.passwordHash))return fail('Username atau password tidak sesuai',401);
        await createSession(user.id);return NextResponse.json({user:{id:user.id,username:user.username}});
    }catch(e){return serverError(e);}}
    