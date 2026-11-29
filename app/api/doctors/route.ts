
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { doctors } from "@/db/schema/doctors";
import { requireAdmin } from "@/lib/server/admin-guard";

export async function GET() {
  try {
    const data = await db
      .select()
      .from(doctors)
      .where(eq(doctors.isActive, true));

    return NextResponse.json(data);
  } catch (error) {
    console.error(
      "Gagal mengambil data dokter:",
      error
    );

    return NextResponse.json(
      { error: "Gagal mengambil data dokter" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Hanya Admin yang boleh menambah dokter
    const denied = await requireAdmin(request);

    if (denied) {
      return denied;
    }

    const body = await request.json();

    if (
      !body.name ||
      !body.specialty ||
      body.experience === undefined ||
      body.price === undefined
    ) {
      return NextResponse.json(
        {
          error:
            "Nama, spesialisasi, pengalaman, dan harga wajib diisi",
        },
        { status: 400 }
      );
    }

    const experience = Number(body.experience);
    const price = Number(body.price);
    const rating =
      body.rating === undefined
        ? 0
        : Number(body.rating);

    if (
      !Number.isInteger(experience) ||
      experience < 0 ||
      !Number.isInteger(price) ||
      price < 0 ||
      !Number.isFinite(rating)
    ) {
      return NextResponse.json(
        { error: "Data numerik dokter tidak valid" },
        { status: 400 }
      );
    }

    const [newDoctor] = await db
      .insert(doctors)
      .values({
        name: String(body.name).trim(),
        specialty: String(body.specialty).trim(),
        hospital: body.hospital || null,
        experience,
        price,
        rating,
        image: body.image || null,
        description: body.description || null,
        isActive: true,
      })
      .returning();

    return NextResponse.json(
      newDoctor,
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Gagal menambahkan dokter:",
      error
    );

    return NextResponse.json(
      { error: "Gagal menambahkan dokter" },
      { status: 500 }
    );
  }
}
