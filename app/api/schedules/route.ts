import { NextResponse } from "next/server";
import { db } from "../../../db";
import { doctorSchedules } from "../../../db/schema/doctorSchedules";
import { doctors } from "../../../db/schema/doctors";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");

    const data = doctorId
      ? await db
          .select()
          .from(doctorSchedules)
          .where(eq(doctorSchedules.doctorId, doctorId))
      : await db.select().from(doctorSchedules);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal mengambil jadwal:", error);

    return NextResponse.json(
      { error: "Gagal mengambil jadwal dokter" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.doctorId || !body.date || !body.startTime || !body.endTime) {
      return NextResponse.json(
        { error: "ID dokter, tanggal, jam mulai, dan jam selesai wajib diisi" },
        { status: 400 }
      );
    }

    const doctor = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, body.doctorId));

    if (doctor.length === 0) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    const newSchedule = await db
      .insert(doctorSchedules)
      .values({
        doctorId: body.doctorId,
        date: body.date,
        startTime: body.startTime,
        endTime: body.endTime,
        isAvailable: body.isAvailable ?? true,
      })
      .returning();

    return NextResponse.json(newSchedule[0], { status: 201 });
  } catch (error) {
    console.error("Gagal menambahkan jadwal:", error);

    return NextResponse.json(
      { error: "Gagal menambahkan jadwal dokter" },
      { status: 500 }
    );
  }
}