import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { doctorSchedules } from "../../../../db/schema/doctorSchedules";
import { eq } from "drizzle-orm";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updatedSchedule = await db
      .update(doctorSchedules)
      .set({
        doctorId: body.doctorId,
        date: body.date,
        startTime: body.startTime,
        endTime: body.endTime,
        isAvailable: body.isAvailable,
      })
      .where(eq(doctorSchedules.id, id))
      .returning();

    if (updatedSchedule.length === 0) {
      return NextResponse.json(
        { error: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedSchedule[0]);
  } catch (error) {
    console.error("Gagal mengubah jadwal:", error);

    return NextResponse.json(
      { error: "Gagal mengubah jadwal dokter" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const deletedSchedule = await db
      .delete(doctorSchedules)
      .where(eq(doctorSchedules.id, id))
      .returning();

    if (deletedSchedule.length === 0) {
      return NextResponse.json(
        { error: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Jadwal berhasil dihapus",
      data: deletedSchedule[0],
    });
  } catch (error) {
    console.error("Gagal menghapus jadwal:", error);

    return NextResponse.json(
      { error: "Gagal menghapus jadwal dokter" },
      { status: 500 }
    );
  }
}