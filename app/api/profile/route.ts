import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { getSessionUser } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
const input=z.object({fullName:z.string().trim().min(2).max(120),gender:z.enum(['Laki-laki','Perempuan']).nullable(),age:z.number().int().min(1).max(120).nullable()});
export async function GET(){try{const u=await getSessionUser();if(!u)return fail('Harus login',401);const [p]=await db.select().from(profiles).where(eq(profiles.userId,u.id)).limit(1);return NextResponse.json({profile:p||{fullName:u.username,gender:null,age:null},username:u.username});}catch(e){return serverError(e);}}
export async function PUT(req:Request){if(!validOrigin(req))return fail('Origin tidak diizinkan',403);try{const u=await getSessionUser();if(!u)return fail('Harus login',401);const p=input.safeParse(await req.json());if(!p.success)return fail('Data profil tidak valid');const [saved]=await db.insert(profiles).values({userId:u.id,...p.data}).onConflictDoUpdate({target:profiles.userId,set:p.data}).returning();return NextResponse.json({profile:saved});}catch(e){return serverError(e);}}
