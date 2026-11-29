import {
  NextResponse,
  connection,
} from "next/server";

import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { chatMessages } from "@/db/schema/chatMessages";
import { doctors } from "@/db/schema/doctors";

import { getSessionUser } from "@/lib/server/auth";

import {
  fail,
  serverError,
  validOrigin,
} from "@/lib/server/http";

const querySchema = z.object({
  doctorId: z.string().uuid(),
});

const messageSchema = z.object({
  doctorId: z.string().uuid(),

  patientName: z
    .string()
    .trim()
    .min(2)
    .max(150),

  patientPhone: z
    .string()
    .trim()
    .regex(/^[+0-9() .-]{8,20}$/),

  message: z
    .string()
    .trim()
    .min(1)
    .max(2000),
});

export async function GET(request: Request) {
  await connection();

  try {
    const user = await getSessionUser();

    if (!user) {
      return fail("Harus login", 401);
    }

    const url = new URL(request.url);

    const parsed = querySchema.safeParse({
      doctorId: url.searchParams.get("doctorId"),
    });

    if (!parsed.success) {
      return fail("ID dokter tidak valid", 400);
    }

    const messages = await db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.userId, user.id),
          eq(
            chatMessages.doctorId,
            parsed.data.doctorId
          )
        )
      )
      .orderBy(asc(chatMessages.createdAt));

    return NextResponse.json(messages);
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request) {
  if (!validOrigin(request)) {
    return fail("Origin tidak diizinkan", 403);
  }

  try {
    const user = await getSessionUser();

    if (!user) {
      return fail("Harus login", 401);
    }

    const parsed = messageSchema.safeParse(
      await request.json()
    );

    if (!parsed.success) {
      return fail("Data pesan tidak valid", 400);
    }

    const data = parsed.data;

    const [doctor] = await db
      .select({
        id: doctors.id,
      })
      .from(doctors)
      .where(eq(doctors.id, data.doctorId))
      .limit(1);

    if (!doctor) {
      return fail("Dokter tidak ditemukan", 404);
    }

    const [newMessage] = await db
      .insert(chatMessages)
      .values({
        userId: user.id,
        doctorId: data.doctorId,
        patientName: data.patientName,
        patientPhone: data.patientPhone,
        sender: "patient",
        message: data.message,
      })
      .returning();

    return NextResponse.json(
      newMessage,
      { status: 201 }
    );
  } catch (error) {
    return serverError(error);
  }
}
