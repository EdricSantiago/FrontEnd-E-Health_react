import { db } from "@/db";
import { eq } from "drizzle-orm";
import { NextResponse, connection } from "next/server";

import { bmiRecords, insuranceApplications, orders } from "@/db/schema";

import { getSessionUser } from "@/lib/server/auth";
import { fail, serverError } from "@/lib/server/http";

export async function GET() {
    await connection();

    try {
        const user = await getSessionUser();

        if (!user) {
            return fail("Harus login", 401);
        }

        const [o, b, i] = await Promise.all([
            db.select().from(orders).where(eq(orders.userId, user.id)),

            db.select().from(bmiRecords).where(eq(bmiRecords.userId, user.id)),

            db.select().from(insuranceApplications).where(eq(insuranceApplications.userId, user.id)),
        ]);

        const rows = [
            ...o.map(item => ({
                id: String(item.id),
                type: "pesanan",
                title: "Pesanan Toko",
                description: "Rp" + item.total.toLocaleString("id-ID"),
                status: item.status,
                date: item.createdAt.toISOString(),
            })),

            ...b.map(item => ({
                id: String(item.id),
                type: "bmi",
                title: "BMI " + item.bmi,
                description: item.category,
                status: "Tersimpan",
                date: item.createdAt.toISOString(),
            })),

            ...i.map(item => ({
                id: String(item.id),
                type: "asuransi",
                title: "Pengajuan " + item.plan,
                description: "Premi contoh Rp" + item.total.toLocaleString("id-ID"),
                status: item.status,
                date: item.createdAt.toISOString(),
            })),
        ].sort((x, y) => y.date.localeCompare(x.date));

        return NextResponse.json({
            history: rows,
        });
    } catch (error) {
        return serverError(error);
    }
}
