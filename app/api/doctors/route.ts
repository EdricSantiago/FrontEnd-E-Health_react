import { NextResponse } from "next/server";
import { db } from "../../../db";
import { doctors } from "../../../db/schema/doctors";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const data = await db
      .select()
      .from(doctors)
      .where(eq(doctors.isActive, true));

    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal mengambil data dokter:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data dokter" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.name ||
      !body.specialty ||
      body.experience === undefined ||
      body.price === undefined
    ) {
      return NextResponse.json(
        { error: "Nama, spesialisasi, pengalaman, dan harga wajib diisi" },
        { status: 400 }
      );
    }

    const newDoctor = await db
      .insert(doctors)
      .values({
        name: body.name,
        specialty: body.specialty,
        hospital: body.hospital || null,
        experience: Number(body.experience),
        price: Number(body.price),
        rating: body.rating ? Number(body.rating) : 0,
        image: body.image || null,
        description: body.description || null,
      })
      .returning();

    return NextResponse.json(newDoctor[0], { status: 201 });
  } catch (error) {
    console.error("Gagal menambahkan dokter:", error);

    return NextResponse.json(
      { error: "Gagal menambahkan dokter" },
      { status: 500 }
    );
  }
}