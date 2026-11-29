import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { doctors } from "@/db/schema/doctors";
import { doctorSchedules } from "@/db/schema/doctorSchedules";
import { requireAdmin } from "@/lib/server/admin-guard";

type Params = {
  params: Promise<{ id: string }>;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const timePattern =
  /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;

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
        { error: "ID jadwal tidak valid" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const changes: Partial<
      typeof doctorSchedules.$inferInsert
    > = {};

    if (body.doctorId !== undefined) {
      if (
        typeof body.doctorId !== "string" ||
        !uuidPattern.test(body.doctorId)
      ) {
        return NextResponse.json(
          { error: "ID dokter tidak valid" },
          { status: 400 }
        );
      }

      const [doctor] = await db
        .select({ id: doctors.id })
        .from(doctors)
        .where(eq(doctors.id, body.doctorId))
        .limit(1);

      if (!doctor) {
        return NextResponse.json(
          { error: "Dokter tidak ditemukan" },
          { status: 404 }
        );
      }

      changes.doctorId = body.doctorId;
    }

    if (body.date !== undefined) {
      if (
        typeof body.date !== "string" ||
        !datePattern.test(body.date)
      ) {
        return NextResponse.json(
          { error: "Tanggal tidak valid" },
          { status: 400 }
        );
      }

      changes.date = body.date;
    }

    if (body.startTime !== undefined) {
      if (
        typeof body.startTime !== "string" ||
        !timePattern.test(body.startTime)
      ) {
        return NextResponse.json(
          { error: "Jam mulai tidak valid" },
          { status: 400 }
        );
      }

      changes.startTime = body.startTime;
    }

    if (body.endTime !== undefined) {
      if (
        typeof body.endTime !== "string" ||
        !timePattern.test(body.endTime)
      ) {
        return NextResponse.json(
          { error: "Jam selesai tidak valid" },
          { status: 400 }
        );
      }

      changes.endTime = body.endTime;
    }

    if (body.isAvailable !== undefined) {
      if (typeof body.isAvailable !== "boolean") {
        return NextResponse.json(
          {
            error:
              "isAvailable harus berupa boolean",
          },
          { status: 400 }
        );
      }

      changes.isAvailable = body.isAvailable;
    }

    if (Object.keys(changes).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data untuk diperbarui" },
        { status: 400 }
      );
    }

    const [current] = await db
      .select()
      .from(doctorSchedules)
      .where(eq(doctorSchedules.id, id))
      .limit(1);

    if (!current) {
      return NextResponse.json(
        { error: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    const start = changes.startTime ?? current.startTime;
    const end = changes.endTime ?? current.endTime;

    if (start >= end) {
      return NextResponse.json(
        {
          error:
            "Jam selesai harus lebih besar dari jam mulai",
        },
        { status: 400 }
      );
    }

    const [updatedSchedule] = await db
      .update(doctorSchedules)
      .set(changes)
      .where(eq(doctorSchedules.id, id))
      .returning();

    return NextResponse.json(updatedSchedule);
  } catch (error) {
    console.error(
      "Gagal mengubah jadwal:",
      error
    );

    return NextResponse.json(
      { error: "Gagal mengubah jadwal dokter" },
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
        { error: "ID jadwal tidak valid" },
        { status: 400 }
      );
    }

    const [deletedSchedule] = await db
      .delete(doctorSchedules)
      .where(eq(doctorSchedules.id, id))
      .returning();

    if (!deletedSchedule) {
      return NextResponse.json(
        { error: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Jadwal berhasil dihapus",
      data: deletedSchedule,
    });
  } catch (error) {
    console.error(
      "Gagal menghapus jadwal:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Gagal menghapus jadwal. Periksa apakah jadwal sudah memiliki booking.",
      },
      { status: 500 }
    );
  }
}
