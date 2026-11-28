import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { homecare } from "../../../../db/schema/homecare";
import { eq } from "drizzle-orm";

type Params = {
  params: Promise<{ id: string }>;
};

// GET detail homecare
export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const data = await db
      .select()
      .from(homecare)
      .where(eq(homecare.id, id));

    if (data.length === 0) {
      return NextResponse.json(
        { error: "Permintaan homecare tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(data[0]);
  } catch (error) {
    console.error("Gagal mengambil detail homecare:", error);

    return NextResponse.json(
      { error: "Gagal mengambil detail homecare" },
      { status: 500 }
    );
  }
}

// PUT update status homecare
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
        { error: "Status homecare tidak valid" },
        { status: 400 }
      );
    }

    const updated = await db
      .update(homecare)
      .set({ status: body.status })
      .where(eq(homecare.id, id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Permintaan homecare tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Gagal mengubah status homecare:", error);

    return NextResponse.json(
      { error: "Gagal mengubah status homecare" },
      { status: 500 }
    );
  }
}

// DELETE = membatalkan permintaan homecare
export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const cancelled = await db
      .update(homecare)
      .set({ status: "cancelled" })
      .where(eq(homecare.id, id))
      .returning();

    if (cancelled.length === 0) {
      return NextResponse.json(
        { error: "Permintaan homecare tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Permintaan homecare berhasil dibatalkan",
      data: cancelled[0],
    });
  } catch (error) {
    console.error("Gagal membatalkan homecare:", error);

    return NextResponse.json(
      { error: "Gagal membatalkan homecare" },
      { status: 500 }
    );
  }
}