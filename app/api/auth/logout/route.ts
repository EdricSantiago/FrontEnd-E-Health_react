import { NextResponse } from 'next/server';
import { clearSession } from '@/lib/server/auth';
import { fail,serverError,validOrigin } from '@/lib/server/http';
export async function POST(req:Request){if(!validOrigin(req))return fail('Origin tidak diizinkan',403);try{await clearSession();return NextResponse.json({ok:true});}catch(e){return serverError(e);}}
