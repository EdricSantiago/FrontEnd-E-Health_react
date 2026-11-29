import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { ADMIN_USERNAME } from "@/lib/server/admin-auth";
import { users, profiles, settings } from '@/db/schema';
import { createSession,hashPassword } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
const input=z.object({username:z.string().regex(/^[a-zA-Z0-9_.-]{3,24}$/),password:z.string().min(8).max(128)});
export async function POST(req:Request){
    if(!validOrigin(req))return fail('Origin tidak diizinkan',403);
    try{const parsed=input.safeParse(await req.json());if(!parsed.success)return fail('Username 3-24 karakter dan password minimal 8 karakter');
        const username=parsed.data.username.toLowerCase();
        if (username === ADMIN_USERNAME) {
        return fail("Username sudah digunakan", 409);
        }
        const existing=await db.select({id:users.id}).from(users).where(eq(users.username,username)).limit(1);if(existing.length)return fail('Username sudah digunakan',409);
        const [user]=await db.insert(users).values({username,passwordHash:hashPassword(parsed.data.password)}).returning({id:users.id,username:users.username});
        await db.insert(profiles).values({userId:user.id,fullName:username});await db.insert(settings).values({userId:user.id});
        await createSession(user.id);return NextResponse.json({user},{status:201});
    }catch(e){if((e as {code?:string}).code==='23505')return fail('Username sudah digunakan',409);return serverError(e);}
}
