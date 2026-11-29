import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { bookings } from "@/db/schema/bookings";
import { doctorSchedules } from "@/db/schema/doctorSchedules";

import { getSessionUser } from "@/lib/server/auth";
import { requireAdmin } from "@/lib/server/admin-guard";

import {
  fail,
  serverError,
  validOrigin,
} from "@/lib/server/http";

const bookingSchema = z.object({
  doctorId: z.string().uuid(),

  scheduleId: z.string().uuid(),

  patientName: z
    .string()
    .trim()
    .min(2)
    .max(150),

  patientPhone: z
    .string()
    .trim()
    .regex(/^[+0-9() .-]{8,20}$/),

  complaint: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional(),
});

export async function GET() {
  try {
    const denied = await requireAdmin();

    if (denied) {
      return denied;
    }

    const data = await db
      .select()
      .from(bookings);

    return NextResponse.json(data);
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request) {
  if (!validOrigin(request)) {
    return fail("Origin tidak diizinkan", 403);
  }

  try {
    const user = await getSessionUser();

    if (!user) {
      return fail("Silakan login terlebih dahulu", 401);
    }

    const parsed = bookingSchema.safeParse(
      await request.json()
    );

    if (!parsed.success) {
      return fail("Data booking tidak valid", 400);
    }

    const data = parsed.data;

    const [schedule] = await db
      .select()
      .from(doctorSchedules)
      .where(
        eq(doctorSchedules.id, data.scheduleId)
      )
      .limit(1);

    if (!schedule) {
      return fail("Jadwal tidak ditemukan", 404);
    }

    if (
      schedule.doctorId !== data.doctorId ||
      !schedule.isAvailable
    ) {
      return fail("Jadwal dokter tidak tersedia", 400);
    }

    const existingBooking = await db
      .select({
        id: bookings.id,
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.scheduleId, data.scheduleId),
          ne(bookings.status, "cancelled")
        )
      )
      .limit(1);

    if (existingBooking.length > 0) {
      return fail("Jadwal sudah dibooking", 409);
    }

    const [booking] = await db
      .insert(bookings)
      .values({
        userId: user.id,
        doctorId: data.doctorId,
        scheduleId: data.scheduleId,
        patientName: data.patientName,
        patientPhone: data.patientPhone,
        complaint: data.complaint ?? null,
        status: "pending",
      })
      .returning();

    return NextResponse.json(
      booking,
      { status: 201 }
    );
  } catch (error) {
    const dbError = error as {
      code?: string;
      cause?: { code?: string };
    };

    if (
      dbError.code === "23505" ||
      dbError.cause?.code === "23505"
    ) {
      return fail("Jadwal sudah dibooking", 409);
    }

    return serverError(error);
  }
}
