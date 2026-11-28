import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { getSessionUser } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
const input=z.object({language:z.enum(['id','en']),notifications:z.boolean(),sound:z.boolean(),saveHistory:z.boolean()});
export async function GET(){try{const u=await getSessionUser();if(!u)return fail('Harus login',401);const [s]=await db.select().from(settings).where(eq(settings.userId,u.id)).limit(1);return NextResponse.json({settings:s||{language:'id',notifications:true,sound:true,saveHistory:true}});}catch(e){return serverError(e);}}
export async function PUT(req:Request){if(!validOrigin(req))return fail('Origin tidak diizinkan',403);try{const u=await getSessionUser();if(!u)return fail('Harus login',401);const p=input.safeParse(await req.json());if(!p.success)return fail('Pengaturan tidak valid');const [s]=await db.insert(settings).values({userId:u.id,...p.data}).onConflictDoUpdate({target:settings.userId,set:p.data}).returning();return NextResponse.json({settings:s});}catch(e){return serverError(e);}}
