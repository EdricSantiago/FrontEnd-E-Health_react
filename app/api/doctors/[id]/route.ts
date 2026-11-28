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

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updatedDoctor = await db
      .update(doctors)
      .set({
        ...(body.name !== undefined && { name: body.name }),
        ...(body.specialty !== undefined && { specialty: body.specialty }),
        ...(body.hospital !== undefined && { hospital: body.hospital }),
        ...(body.experience !== undefined && {
          experience: Number(body.experience),
        }),
        ...(body.price !== undefined && { price: Number(body.price) }),
        ...(body.rating !== undefined && { rating: Number(body.rating) }),
        ...(body.image !== undefined && { image: body.image }),
        ...(body.description !== undefined && {
          description: body.description,
        }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
      })
      .where(eq(doctors.id, id))
      .returning();

    if (updatedDoctor.length === 0) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedDoctor[0]);
  } catch (error) {
    console.error("Gagal mengupdate dokter:", error);

    return NextResponse.json(
      { error: "Gagal mengupdate dokter" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const deletedDoctor = await db
      .delete(doctors)
      .where(eq(doctors.id, id))
      .returning();

    if (deletedDoctor.length === 0) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Dokter berhasil dihapus",
      data: deletedDoctor[0],
    });
  } catch (error) {
    console.error("Gagal menghapus dokter:", error);

    return NextResponse.json(
      { error: "Gagal menghapus dokter" },
      { status: 500 }
    );
  }
}