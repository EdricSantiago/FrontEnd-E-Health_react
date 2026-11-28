import 'server-only';
import { NextResponse } from 'next/server';
export function fail(message:string,status=400){return NextResponse.json({error:message},{status});}
export function validOrigin(req:Request){const origin=req.headers.get('origin');if(!origin)return true;try{return new URL(origin).host===new URL(req.url).host;}catch{return false;}}
export function serverError(err:unknown){console.error('HeiDoc API:',err);return fail('Terjadi kesalahan server. Periksa konfigurasi database.',500);}
