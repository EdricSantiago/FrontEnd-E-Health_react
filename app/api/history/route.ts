import { NextResponse, connection } from "next/server";
import { desc, eq } from "drizzle-orm";

import { db } from "@/db";

import {
    bookings,
    doctors,
    orders,
    bmiRecords,
    insuranceApplications,
} from "@/db/schema";

import { getSessionUser } from "@/lib/server/auth";

import {
    fail,
    serverError,
} from "@/lib/server/http";

export async function GET() {
    await connection();
    
    try {
        const user = await getSessionUser();
        
        if (!user) {
            return fail("Harus login", 401);
        }
        
        const [
            bookingRows,
            orderRows,
            bmiRows,
            insuranceRows,
        ] = await Promise.all([
            db
            .select({
                id: bookings.id,
                doctorName: doctors.name,
                status: bookings.status,
                createdAt: bookings.createdAt,
            })
            .from(bookings)
            .innerJoin(
                doctors,
                eq(bookings.doctorId, doctors.id)
            )
            .where(eq(bookings.userId, user.id))
            .orderBy(desc(bookings.createdAt)),
            
            db
            .select()
            .from(orders)
            .where(eq(orders.userId, user.id)),
            
            db
            .select()
            .from(bmiRecords)
            .where(eq(bmiRecords.userId, user.id)),
            
            db
            .select()
            .from(insuranceApplications)
            .where(
                eq(insuranceApplications.userId, user.id)
            ),
        ]);
        
        const history = [
            ...bookingRows.map((booking) => ({
                id: String(booking.id),
                type: "konsultasi",
                title: `Booking ${booking.doctorName}`,
                description: "Janji konsultasi dokter",
                status: booking.status,
                date: booking.createdAt.toISOString(),
            })),
            
            ...orderRows.map((order) => ({
                id: String(order.id),
                type: "pesanan",
                title: "Pesanan Toko",
                description:
                "Rp" +
                order.total.toLocaleString("id-ID"),
                status: order.status,
                date: order.createdAt.toISOString(),
            })),
            
            ...bmiRows.map((record) => ({
                id: String(record.id),
                type: "bmi",
                title: "BMI " + record.bmi,
                description: record.category,
                status: "Tersimpan",
                date: record.createdAt.toISOString(),
            })),
            
            ...insuranceRows.map((application) => ({
                id: String(application.id),
                type: "asuransi",
                title:
                "Pengajuan " + application.plan,
                description:
                "Premi contoh Rp" +
                application.total.toLocaleString("id-ID"),
                status: application.status,
                date: application.createdAt.toISOString(),
            })),
        ].sort((a, b) =>
            b.date.localeCompare(a.date)
    );
    
    return NextResponse.json({ history });
} catch (error) {
    return serverError(error);
}
}
