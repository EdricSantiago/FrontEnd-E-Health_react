import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { doctors } from "@/db/schema/doctors";
import { requireAdmin } from "@/lib/server/admin-guard";

type Params = {
  params: Promise<{ id: string }>;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  request: Request,
  { params }: Params
) {
  try {
    const { id } = await params;

    if (!uuidPattern.test(id)) {
      return NextResponse.json(
        { error: "ID dokter tidak valid" },
        { status: 400 }
      );
    }

    const [doctor] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, id))
      .limit(1);

    if (!doctor) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(doctor);
  } catch (error) {
    console.error(
      "Gagal mengambil detail dokter:",
      error
    );

    return NextResponse.json(
      { error: "Gagal mengambil detail dokter" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: Params
) {
  try {
    const denied = await requireAdmin(request);

    if (denied) {
      return denied;
    }

    const { id } = await params;

    if (!uuidPattern.test(id)) {
      return NextResponse.json(
        { error: "ID dokter tidak valid" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const changes: Partial<
      typeof doctors.$inferInsert
    > = {};

    if (body.name !== undefined) {
      changes.name = String(body.name).trim();
    }

    if (body.specialty !== undefined) {
      changes.specialty =
        String(body.specialty).trim();
    }

    if (body.hospital !== undefined) {
      changes.hospital = body.hospital;
    }

    if (body.experience !== undefined) {
      const value = Number(body.experience);

      if (!Number.isInteger(value) || value < 0) {
        return NextResponse.json(
          { error: "Pengalaman dokter tidak valid" },
          { status: 400 }
        );
      }

      changes.experience = value;
    }

    if (body.price !== undefined) {
      const value = Number(body.price);

      if (!Number.isInteger(value) || value < 0) {
        return NextResponse.json(
          { error: "Harga konsultasi tidak valid" },
          { status: 400 }
        );
      }

      changes.price = value;
    }

    if (body.rating !== undefined) {
      const value = Number(body.rating);

      if (!Number.isFinite(value)) {
        return NextResponse.json(
          { error: "Rating tidak valid" },
          { status: 400 }
        );
      }

      changes.rating = value;
    }

    if (body.image !== undefined) {
      changes.image = body.image;
    }

    if (body.description !== undefined) {
      changes.description = body.description;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { error: "Status aktif harus boolean" },
          { status: 400 }
        );
      }

      changes.isActive = body.isActive;
    }

    if (Object.keys(changes).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data untuk diperbarui" },
        { status: 400 }
      );
    }

    const [updatedDoctor] = await db
      .update(doctors)
      .set(changes)
      .where(eq(doctors.id, id))
      .returning();

    if (!updatedDoctor) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedDoctor);
  } catch (error) {
    console.error(
      "Gagal mengubah dokter:",
      error
    );

    return NextResponse.json(
      { error: "Gagal mengubah dokter" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: Params
) {
  try {
    const denied = await requireAdmin(request);

    if (denied) {
      return denied;
    }

    const { id } = await params;

    if (!uuidPattern.test(id)) {
      return NextResponse.json(
        { error: "ID dokter tidak valid" },
        { status: 400 }
      );
    }

    const [deletedDoctor] = await db
      .delete(doctors)
      .where(eq(doctors.id, id))
      .returning();

    if (!deletedDoctor) {
      return NextResponse.json(
        { error: "Dokter tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Dokter berhasil dihapus",
      data: deletedDoctor,
    });
  } catch (error) {
    console.error(
      "Gagal menghapus dokter:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Gagal menghapus dokter. Periksa apakah dokter masih memiliki jadwal atau booking.",
      },
      { status: 500 }
    );
  }
}
