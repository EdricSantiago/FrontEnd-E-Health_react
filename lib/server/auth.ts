import 'server-only';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { eq, and, gt } from 'drizzle-orm';
import { db } from '@/db';
import { users, sessions } from '@/db/schema';
const COOKIE='heidoc_session';
const MAX_AGE=60*60*24*7;
export function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return `scrypt:${salt}:${scryptSync(password,salt,64).toString('hex')}`;}
export function verifyPassword(password:string,record:string){const parts=record.split(':');if(parts.length!==3||parts[0]!=='scrypt')return false;const a=Buffer.from(parts[2],'hex');const b=scryptSync(password,parts[1],64);return a.length===b.length&&timingSafeEqual(a,b);}
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function createSession(userId:string){const token=randomBytes(32).toString('hex');await db.insert(sessions).values({userId,tokenHash:digest(token),expiresAt:new Date(Date.now()+MAX_AGE*1000)});(await cookies()).set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:MAX_AGE});}
export async function getSessionUser(){const cookie=(await cookies()).get(COOKIE)?.value;if(!cookie)return null;const rows=await db.select({id:users.id,username:users.username}).from(sessions).innerJoin(users,eq(sessions.userId,users.id)).where(and(eq(sessions.tokenHash,digest(cookie)),gt(sessions.expiresAt,new Date()))).limit(1);return rows[0]??null;}
export async function clearSession(){const token=(await cookies()).get(COOKIE)?.value;if(token)await db.delete(sessions).where(eq(sessions.tokenHash,digest(token)));(await cookies()).delete(COOKIE);}
