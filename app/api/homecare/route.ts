import { NextResponse } from "next/server";
import { db } from "../../../db";
import { homecare } from "../../../db/schema/homecare";

export async function GET() {
  try {
    const data = await db.select().from(homecare);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal mengambil data homecare:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data homecare" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.patientName ||
      !body.patientPhone ||
      !body.serviceType ||
      !body.address ||
      !body.date ||
      !body.time
    ) {
      return NextResponse.json(
        { error: "Data pasien, layanan, alamat, tanggal, dan waktu wajib diisi" },
        { status: 400 }
      );
    }

    const newRequest = await db
      .insert(homecare)
      .values({
        patientName: body.patientName,
        patientPhone: body.patientPhone,
        serviceType: body.serviceType,
        address: body.address,
        date: body.date,
        time: body.time,
        notes: body.notes || null,
        status: "pending",
      })
      .returning();

    return NextResponse.json(newRequest[0], { status: 201 });
  } catch (error) {
    console.error("Gagal membuat permintaan homecare:", error);

    return NextResponse.json(
      { error: "Gagal membuat permintaan homecare" },
      { status: 500 }
    );
  }
}