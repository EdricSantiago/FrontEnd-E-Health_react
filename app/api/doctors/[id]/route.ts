import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { doctors } from "../../../../db/schema/doctors";
import { eq } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const data = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, id));

    if (data.length === 0) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(data[0]);
  } catch (error) {
    console.error("Gagal mengambil detail dokter:", error);

    return NextResponse.json(
      { error: "Gagal mengambil detail dokter" },
      { status: 500 }
    );
  }
}