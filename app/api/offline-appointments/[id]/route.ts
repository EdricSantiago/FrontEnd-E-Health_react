import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { offlineAppointments } from "../../../../db/schema/offlineAppointments";
import { eq } from "drizzle-orm";

type Params = {
  params: Promise<{ id: string }>;
};

// GET detail janji offline
export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const data = await db
      .select()
      .from(offlineAppointments)
      .where(eq(offlineAppointments.id, id));

    if (data.length === 0) {
      return NextResponse.json(
        { error: "Janji offline tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(data[0]);
  } catch (error) {
    console.error("Gagal mengambil detail janji offline:", error);

    return NextResponse.json(
      { error: "Gagal mengambil detail janji offline" },
      { status: 500 }
    );
  }
}

// PUT update status janji offline
export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedStatuses = [
      "pending",
      "confirmed",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(body.status)) {
      return NextResponse.json(
        { error: "Status janji offline tidak valid" },
        { status: 400 }
      );
    }

    const updated = await db
      .update(offlineAppointments)
      .set({ status: body.status })
      .where(eq(offlineAppointments.id, id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Janji offline tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Gagal mengubah status janji offline:", error);

    return NextResponse.json(
      { error: "Gagal mengubah status janji offline" },
      { status: 500 }
    );
  }
}

// DELETE = membatalkan janji offline
export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const cancelled = await db
      .update(offlineAppointments)
      .set({ status: "cancelled" })
      .where(eq(offlineAppointments.id, id))
      .returning();

    if (cancelled.length === 0) {
      return NextResponse.json(
        { error: "Janji offline tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Janji offline berhasil dibatalkan",
      data: cancelled[0],
    });
  } catch (error) {
    console.error("Gagal membatalkan janji offline:", error);

    return NextResponse.json(
      { error: "Gagal membatalkan janji offline" },
      { status: 500 }
    );
  }
}