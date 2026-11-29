import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { bmiRecords } from '@/db/schema';
import { getSessionUser } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
const input=z.object({heightCm:z.number().int().min(50).max(250),weightKg:z.number().int().min(2).max(400)});
export async function POST(req:Request){if(!validOrigin(req))return fail('Origin tidak diizinkan',403);try{const u=await getSessionUser();if(!u)return fail('Harus login',401);const p=input.safeParse(await req.json());if(!p.success)return fail('Tinggi atau berat badan tidak valid');const x=p.data.weightKg/Math.pow(p.data.heightCm/100,2);const category=x<18.5?'Berat Badan Kurang':x<25?'Normal':x<30?'Berat Badan Berlebih':'Obesitas';const [record]=await db.insert(bmiRecords).values({...p.data,bmi:x.toFixed(1),category,userId:u.id}).returning();return NextResponse.json({record},{status:201});}catch(e){return serverError(e);}}