import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { doctors } from "@/db/schema/doctors";
import { doctorSchedules } from "@/db/schema/doctorSchedules";
import { requireAdmin } from "@/lib/server/admin-guard";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const timePattern =
  /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;

// GET: daftar jadwal dokter
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");

    if (doctorId && !uuidPattern.test(doctorId)) {
      return NextResponse.json(
        { error: "ID dokter tidak valid" },
        { status: 400 }
      );
    }

    const data = doctorId
      ? await db
          .select()
          .from(doctorSchedules)
          .where(eq(doctorSchedules.doctorId, doctorId))
      : await db.select().from(doctorSchedules);

    return NextResponse.json(data);
  } catch (error) {
    console.error(
      "Gagal mengambil jadwal:",
      error
    );

    return NextResponse.json(
      { error: "Gagal mengambil jadwal dokter" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin(request);

    if (denied) {
      return denied;
    }

    const body = await request.json();

    const {
      doctorId,
      date,
      startTime,
      endTime,
      isAvailable,
    } = body;

    if (
      typeof doctorId !== "string" ||
      !uuidPattern.test(doctorId) ||
      typeof date !== "string" ||
      !datePattern.test(date) ||
      typeof startTime !== "string" ||
      !timePattern.test(startTime) ||
      typeof endTime !== "string" ||
      !timePattern.test(endTime)
    ) {
      return NextResponse.json(
        {
          error:
            "ID dokter, tanggal, atau waktu jadwal tidak valid",
        },
        { status: 400 }
      );
    }

    if (
      isAvailable !== undefined &&
      typeof isAvailable !== "boolean"
    ) {
      return NextResponse.json(
        { error: "isAvailable harus berupa boolean" },
        { status: 400 }
      );
    }

    if (startTime >= endTime) {
      return NextResponse.json(
        {
          error:
            "Jam selesai harus lebih besar dari jam mulai",
        },
        { status: 400 }
      );
    }

    const [doctor] = await db
      .select({ id: doctors.id })
      .from(doctors)
      .where(eq(doctors.id, doctorId))
      .limit(1);

    if (!doctor) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    const [newSchedule] = await db
      .insert(doctorSchedules)
      .values({
        doctorId,
        date,
        startTime,
        endTime,
        isAvailable: isAvailable ?? true,
      })
      .returning();

    return NextResponse.json(
      newSchedule,
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Gagal menambahkan jadwal:",
      error
    );

    return NextResponse.json(
      { error: "Gagal menambahkan jadwal dokter" },
      { status: 500 }
    );
  }
}
