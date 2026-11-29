import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { insuranceApplications } from '@/db/schema';
import { getSessionUser } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
const plans={basic:99000,plus:199000,premium:349000};
const input=z.object({name:z.string().trim().min(2).max(120),age:z.number().int().min(1).max(65),plan:z.enum(['basic','plus','premium']),participants:z.number().int().min(1).max(6)});
export async function POST(req:Request){if(!validOrigin(req))return fail('Origin tidak diizinkan',403);try{const u=await getSessionUser();if(!u)return fail('Harus login',401);const p=input.safeParse(await req.json());if(!p.success)return fail('Data pendaftaran tidak valid');const [application]=await db.insert(insuranceApplications).values({...p.data,userId:u.id,total:plans[p.data.plan]*p.data.participants}).returning();return NextResponse.json({application},{status:201});}catch(e){return serverError(e);}}
'@ | Set-Content -Path "app/api/insurance/route.ts" -Encoding UTF8