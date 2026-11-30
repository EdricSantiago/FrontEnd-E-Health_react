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
import { fail, serverError } from "@/lib/server/http";

import type { HistoryRow } from "@/lib/types";

type HistoryType = HistoryRow["type"];

function reportQueryError(
    section: HistoryType,
    error: unknown
) {
    console.error(
        `[HeiDoc Riwayat] Query ${section} gagal:`,
        error
    );
    
    if (
        error instanceof Error &&
        "cause" in error &&
        error.cause
    ) {
        console.error(
            `[HeiDoc Riwayat] Penyebab ${section}:`,
            error.cause
        );
    }
}

export async function GET() {
    try {
        await connection();
        
        const user = await getSessionUser();
        
        if (!user) {
            return fail("Harus login", 401);
        }
        
        const results = await Promise.allSettled([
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
            .select({
                id: orders.id,
                total: orders.total,
                status: orders.status,
                createdAt: orders.createdAt,
            })
            .from(orders)
            .where(eq(orders.userId, user.id))
            .orderBy(desc(orders.createdAt)),
            

            db
            .select({
                id: bmiRecords.id,
                bmi: bmiRecords.bmi,
                category: bmiRecords.category,
                createdAt: bmiRecords.createdAt,
            })
            .from(bmiRecords)
            .where(eq(bmiRecords.userId, user.id))
            .orderBy(desc(bmiRecords.createdAt)),
            

            db
            .select({
                id: insuranceApplications.id,
                plan: insuranceApplications.plan,
                total: insuranceApplications.total,
                status: insuranceApplications.status,
                createdAt: insuranceApplications.createdAt,
            })
            .from(insuranceApplications)
            .where(
                eq(
                    insuranceApplications.userId,
                    user.id
                )
            )
            .orderBy(
                desc(insuranceApplications.createdAt)
            ),
        ] as const);
        
        const history: HistoryRow[] = [];
        
        const unavailableSections: HistoryType[] = [];
        

        const bookingResult = results[0];
        
        if (bookingResult.status === "fulfilled") {
            for (const booking of bookingResult.value) {
                history.push({
                    id: booking.id,
                    type: "konsultasi",
                    title: `Booking ${booking.doctorName}`,
                    description: "Janji konsultasi dokter",
                    status: booking.status,
                    date: booking.createdAt.toISOString(),
                });
            }
        } else {
            unavailableSections.push("konsultasi");
            
            reportQueryError(
                "konsultasi",
                bookingResult.reason
            );
        }
        

        const orderResult = results[1];
        
        if (orderResult.status === "fulfilled") {
            for (const order of orderResult.value) {
                history.push({
                    id: order.id,
                    type: "pesanan",
                    title: "Pesanan Toko",
                    description:
                    "Total pembelian Rp" +
                    order.total.toLocaleString("id-ID"),
                    status: order.status,
                    date: order.createdAt.toISOString(),
                });
            }
        } else {
            unavailableSections.push("pesanan");
            
            reportQueryError(
                "pesanan",
                orderResult.reason
            );
        }
        

        const bmiResult = results[2];
        
        if (bmiResult.status === "fulfilled") {
            for (const record of bmiResult.value) {
                history.push({
                    id: record.id,
                    type: "bmi",
                    title: `BMI ${record.bmi}`,
                    description: record.category,
                    status: "Tersimpan",
                    date: record.createdAt.toISOString(),
                });
            }
        } else {
            unavailableSections.push("bmi");
            
            reportQueryError(
                "bmi",
                bmiResult.reason
            );
        }
        

        const insuranceResult = results[3];
        
        if (insuranceResult.status === "fulfilled") {
            for (const application of insuranceResult.value) {
                history.push({
                    id: application.id,
                    type: "asuransi",
                    title: `Pengajuan ${application.plan}`,
                    description:
                    "Premi ilustrasi Rp" +
                    application.total.toLocaleString("id-ID"),
                    status: application.status,
                    date: application.createdAt.toISOString(),
                });
            }
        } else {
            unavailableSections.push("asuransi");
            
            reportQueryError(
                "asuransi",
                insuranceResult.reason
            );
        }
        

        history.sort((a, b) =>
            b.date.localeCompare(a.date)
    );
    

    if (unavailableSections.length === 4) {
        return NextResponse.json(
            {
                error:
                "Seluruh sumber Riwayat gagal dimuat. Periksa database.",
                unavailableSections,
            },
            { status: 503 }
        );
    }
    

    return NextResponse.json(
        {
            history,
            partial: unavailableSections.length > 0,
            unavailableSections,
        },
        {
            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
} catch (error) {
    return serverError(error);
}
}
