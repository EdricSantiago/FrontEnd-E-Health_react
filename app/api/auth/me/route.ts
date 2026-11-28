import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
export async function GET(){try{const user=await getSessionUser();return NextResponse.json({user},{status:user?200:401});}catch{ return NextResponse.json({user:null},{status:503}); }}
