import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { bookings } from "@/db/schema/bookings";

import { getSessionUser } from "@/lib/server/auth";
import { isAdminLoggedIn } from "@/lib/server/admin-auth";
import { requireAdmin } from "@/lib/server/admin-guard";

import {
  fail,
  serverError,
  validOrigin,
} from "@/lib/server/http";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

const uuidSchema = z.string().uuid();

const updateStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "completed",
    "cancelled",
  ]),
});

export async function GET(
  request: Request,
  { params }: Context
) {
  try {
    const { id } = await params;

    if (!uuidSchema.safeParse(id).success) {
      return fail("ID booking tidak valid", 400);
    }

    const isAdmin = await isAdminLoggedIn();

    const user = isAdmin
      ? null
      : await getSessionUser();

    if (!isAdmin && !user) {
      return fail("Harus login", 401);
    }

    const condition = isAdmin
      ? eq(bookings.id, id)
      : and(
          eq(bookings.id, id),
          eq(bookings.userId, user!.id)
        );

    const [booking] = await db
      .select()
      .from(bookings)
      .where(condition)
      .limit(1);

    if (!booking) {
      return fail("Booking tidak ditemukan", 404);
    }

    return NextResponse.json(booking);
  } catch (error) {
    return serverError(error);
  }
}

export async function PUT(
  request: Request,
  { params }: Context
) {
  try {
    const denied = await requireAdmin(request);

    if (denied) {
      return denied;
    }

    const { id } = await params;

    if (!uuidSchema.safeParse(id).success) {
      return fail("ID booking tidak valid", 400);
    }

    const parsed = updateStatusSchema.safeParse(
      await request.json()
    );

    if (!parsed.success) {
      return fail("Status booking tidak valid", 400);
    }

    const [updatedBooking] = await db
      .update(bookings)
      .set({
        status: parsed.data.status,
      })
      .where(eq(bookings.id, id))
      .returning();

    if (!updatedBooking) {
      return fail("Booking tidak ditemukan", 404);
    }

    return NextResponse.json(updatedBooking);
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: Context
) {
  if (!validOrigin(request)) {
    return fail("Origin tidak diizinkan", 403);
  }

  try {
    const { id } = await params;

    if (!uuidSchema.safeParse(id).success) {
      return fail("ID booking tidak valid", 400);
    }

    const isAdmin = await isAdminLoggedIn();

    const user = isAdmin
      ? null
      : await getSessionUser();

    if (!isAdmin && !user) {
      return fail("Harus login", 401);
    }

    const ownershipCondition = isAdmin
      ? eq(bookings.id, id)
      : and(
          eq(bookings.id, id),
          eq(bookings.userId, user!.id)
        );

    const [cancelledBooking] = await db
      .update(bookings)
      .set({
        status: "cancelled",
      })
      .where(
        and(
          ownershipCondition,
          inArray(bookings.status, [
            "pending",
            "confirmed",
          ])
        )
      )
      .returning();

    if (!cancelledBooking) {
      return fail(
        "Booking tidak ditemukan atau tidak dapat dibatalkan",
        404
      );
    }

    return NextResponse.json({
      message: "Booking berhasil dibatalkan",
      data: cancelledBooking,
    });
  } catch (error) {
    return serverError(error);
  }
}
