import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { bookings } from "../../../../db/schema/bookings";
import { eq } from "drizzle-orm";

type Params = {
  params: Promise<{ id: string }>;
};

// GET detail booking
export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const data = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, id));

    if (data.length === 0) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(data[0]);
  } catch (error) {
    console.error("Gagal mengambil detail booking:", error);

    return NextResponse.json(
      { error: "Gagal mengambil detail booking" },
      { status: 500 }
    );
  }
}

// PUT update status booking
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
        { error: "Status booking tidak valid" },
        { status: 400 }
      );
    }

    const updated = await db
      .update(bookings)
      .set({ status: body.status })
      .where(eq(bookings.id, id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Gagal mengubah booking:", error);

    return NextResponse.json(
      { error: "Gagal mengubah booking" },
      { status: 500 }
    );
  }
}

// DELETE = membatalkan booking
export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params;

    const cancelled = await db
      .update(bookings)
      .set({ status: "cancelled" })
      .where(eq(bookings.id, id))
      .returning();

    if (cancelled.length === 0) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Booking berhasil dibatalkan",
      data: cancelled[0],
    });
  } catch (error) {
    console.error("Gagal membatalkan booking:", error);

    return NextResponse.json(
      { error: "Gagal membatalkan booking" },
      { status: 500 }
    );
  }
}