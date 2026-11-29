import { db } from "@/db";
import { doctors, favoriteDoctors } from "@/db/schema";
import { getSessionUser } from "@/lib/server/auth";
import { fail, serverError, validOrigin } from "@/lib/server/http";
import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
    doctorId: z.string().uuid(),
});

export async function GET() {
    try {
        const user = await getSessionUser();
        if (!user) return fail("Harus login", 401);
        const rows = await db
            .select({ doctor: doctors })
            .from(favoriteDoctors)
            .innerJoin(doctors, eq(favoriteDoctors.doctorId, doctors.id))
            .where(eq(favoriteDoctors.userId, user.id))
            .orderBy(asc(doctors.name));
        return NextResponse.json({ doctorIds: rows.map(row => row.doctor.id), doctors: rows.map(row => row.doctor) });
    } catch (error) {
        return serverError(error);
    }
}

export async function POST(request: Request) {
    if (!validOrigin(request)) return fail("Origin tidak diizinkan", 403);
    try {
        const user = await getSessionUser();
        if (!user) return fail("Harus login", 401);
        const body = bodySchema.safeParse(await request.json());
        if (!body.success) return fail("ID dokter tidak valid", 400);
        const doctor = await db
            .select({ id: doctors.id })
            .from(doctors)
            .where(eq(doctors.id, body.data.doctorId))
            .limit(1);
        if (!doctor.length) return fail("Dokter tidak ditemukan", 404);
        await db
            .insert(favoriteDoctors)
            .values({ userId: user.id, doctorId: body.data.doctorId })
            .onConflictDoNothing();
        return NextResponse.json({ ok: true });
    } catch (error) {
        return serverError(error);
    }
}

export async function DELETE(request: Request) {
    if (!validOrigin(request)) return fail("Origin tidak diizinkan", 403);
    try {
        const user = await getSessionUser();
        if (!user) return fail("Harus login", 401);
        const body = bodySchema.safeParse(await request.json());
        if (!body.success) return fail("ID dokter tidak valid", 400);
        await db
            .delete(favoriteDoctors)
            .where(and(eq(favoriteDoctors.userId, user.id), eq(favoriteDoctors.doctorId, body.data.doctorId)));
        return NextResponse.json({ ok: true });
    } catch (error) {
        return serverError(error);
    }
}
