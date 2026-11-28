import { NextResponse } from "next/server";
import { db } from "../../../db";
import { bookings } from "../../../db/schema/bookings";
import { doctorSchedules } from "../../../db/schema/doctorSchedules";
import { eq, and, ne } from "drizzle-orm";

export async function GET() {
  try {
    const data = await db.select().from(bookings);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal mengambil booking:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data booking" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.doctorId ||
      !body.scheduleId ||
      !body.patientName ||
      !body.patientPhone
    ) {
      return NextResponse.json(
        { error: "Data dokter, jadwal, nama, dan nomor telepon wajib diisi" },
        { status: 400 }
      );
    }

    // Cek apakah jadwal tersedia
    const schedule = await db
      .select()
      .from(doctorSchedules)
      .where(eq(doctorSchedules.id, body.scheduleId));

    if (schedule.length === 0) {
      return NextResponse.json(
        { error: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    if (!schedule[0].isAvailable || schedule[0].doctorId !== body.doctorId) {
      return NextResponse.json(
        { error: "Jadwal dokter tidak tersedia" },
        { status: 400 }
      );
    }

    // Cek apakah jadwal sudah dibooking
    const existingBooking = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.scheduleId, body.scheduleId),
          ne(bookings.status, "cancelled")
        )
      );

    if (existingBooking.length > 0) {
      return NextResponse.json(
        { error: "Jadwal sudah dibooking" },
        { status: 400 }
      );
    }

    // Buat booking baru
    const newBooking = await db
      .insert(bookings)
      .values({
        doctorId: body.doctorId,
        scheduleId: body.scheduleId,
        patientName: body.patientName,
        patientPhone: body.patientPhone,
        complaint: body.complaint || null,
        status: "pending",
      })
      .returning();

    return NextResponse.json(newBooking[0], { status: 201 });
  } catch (error) {
    console.error("Gagal membuat booking:", error);

    return NextResponse.json(
      { error: "Gagal membuat booking" },
      { status: 500 }
    );
  }
}