import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import {appointments,orders,bmiRecords,insuranceApplications,doctors} from '@/db/schema';
import {getSessionUser} from '@/lib/server/auth';
import {fail,serverError} from '@/lib/server/http';
export async function GET(){try{const u=await getSessionUser();if(!u)return fail('Harus login',401);
    const [a,o,b,i]=await Promise.all([
        db.select({id:appointments.id,date:appointments.createdAt,status:appointments.status,doctorName:doctors.name}).from(appointments).innerJoin(doctors,eq(appointments.doctorId,doctors.id)).where(eq(appointments.userId,u.id)),
        db.select().from(orders).where(eq(orders.userId,u.id)),db.select().from(bmiRecords).where(eq(bmiRecords.userId,u.id)),db.select().from(insuranceApplications).where(eq(insuranceApplications.userId,u.id))]);
        const rows=[...a.map(x=>({id:x.id,type:'konsultasi',title:'Booking '+x.doctorName,description:'Janji dokter',status:x.status,date:x.date.toISOString()})),...o.map(x=>({id:x.id,type:'pesanan',title:'Pesanan Toko',description:'Rp'+x.total.toLocaleString('id-ID'),status:x.status,date:x.createdAt.toISOString()})),...b.map(x=>({id:x.id,type:'bmi',title:'BMI '+x.bmi,description:x.category,status:'Tersimpan',date:x.createdAt.toISOString()})),...i.map(x=>({id:x.id,type:'asuransi',title:'Pengajuan '+x.plan,description:'Premi contoh Rp'+x.total.toLocaleString('id-ID'),status:x.status,date:x.createdAt.toISOString()}))].sort((x,y)=>y.date.localeCompare(x.date));
        return NextResponse.json({history:rows});}catch(e){return serverError(e);}}
        