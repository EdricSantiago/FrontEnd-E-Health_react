import { NextResponse } from "next/server";
import { db } from "../../../db";
import { chatMessages } from "../../../db/schema/chatMessages";
import { doctors } from "../../../db/schema/doctors";
import { eq, and, asc } from "drizzle-orm";

// GET riwayat chat
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const doctorId = searchParams.get("doctorId");
    const patientPhone = searchParams.get("patientPhone");

    if (!doctorId || !patientPhone) {
      return NextResponse.json(
        { error: "doctorId dan patientPhone wajib diisi" },
        { status: 400 }
      );
    }

    const data = await db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.doctorId, doctorId),
          eq(chatMessages.patientPhone, patientPhone)
        )
      )
      .orderBy(asc(chatMessages.createdAt));

    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal mengambil chat:", error);

    return NextResponse.json(
      { error: "Gagal mengambil riwayat chat" },
      { status: 500 }
    );
  }
}

// POST kirim pesan
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.doctorId ||
      !body.patientName ||
      !body.patientPhone ||
      !body.message
    ) {
      return NextResponse.json(
        { error: "Data dokter, pasien, nomor telepon, dan pesan wajib diisi" },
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

    const newMessage = await db
      .insert(chatMessages)
      .values({
        doctorId: body.doctorId,
        patientName: body.patientName,
        patientPhone: body.patientPhone,
        sender: "patient",
        message: body.message,
      })
      .returning();

    return NextResponse.json(newMessage[0], { status: 201 });
  } catch (error) {
    console.error("Gagal mengirim chat:", error);

    return NextResponse.json(
      { error: "Gagal mengirim pesan" },
      { status: 500 }
    );
  }
}