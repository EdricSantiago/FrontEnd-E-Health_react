import { NextResponse } from "next/server";
import { db } from "../../../db";
import { offlineAppointments } from "../../../db/schema/offlineAppointments";
import { doctors } from "../../../db/schema/doctors";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const data = await db.select().from(offlineAppointments);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal mengambil janji offline:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data janji offline" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.doctorId ||
      !body.patientName ||
      !body.patientPhone ||
      !body.hospital ||
      !body.date ||
      !body.time
    ) {
      return NextResponse.json(
        { error: "Data dokter, pasien, rumah sakit, tanggal, dan waktu wajib diisi" },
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

    const newAppointment = await db
      .insert(offlineAppointments)
      .values({
        doctorId: body.doctorId,
        patientName: body.patientName,
        patientPhone: body.patientPhone,
        hospital: body.hospital,
        date: body.date,
        time: body.time,
        complaint: body.complaint || null,
        status: "pending",
      })
      .returning();

    return NextResponse.json(newAppointment[0], { status: 201 });
  } catch (error) {
    console.error("Gagal membuat janji offline:", error);

    return NextResponse.json(
      { error: "Gagal membuat janji offline" },
      { status: 500 }
    );
  }
}