import { NextResponse, connection } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { demoChatMessages } from "@/db/schema/demoChat";
import { getSessionUser } from "@/lib/server/auth";
import {
    fail,
    serverError,
    validOrigin,
} from "@/lib/server/http";

const querySchema = z.object({
    channel: z.enum(["animal", "nutrition"]),
    doctor: z.string().trim().min(1).max(120),
});

const bodySchema = z.object({
    channel: z.enum(["animal", "nutrition"]),
    doctorName: z.string().trim().min(1).max(120),
    message: z.string().trim().min(1).max(1000),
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
            channel: url.searchParams.get("channel"),
            doctor: url.searchParams.get("doctor"),
        });
        
        if (!parsed.success) {
            return fail("Parameter chat tidak valid", 400);
        }
        
        const messages = await db
        .select()
        .from(demoChatMessages)
        .where(
            and(
                eq(demoChatMessages.userId, user.id),
                eq(
                    demoChatMessages.channel,
                    parsed.data.channel
                ),
                eq(
                    demoChatMessages.doctorName,
                    parsed.data.doctor
                )
            )
        )
        .orderBy(asc(demoChatMessages.createdAt))
        .limit(200);
        
        return NextResponse.json({ messages });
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
        
        const parsed = bodySchema.safeParse(
            await request.json()
        );
        
        if (!parsed.success) {
            return fail("Data pesan tidak valid", 400);
        }
        
        const [message] = await db
        .insert(demoChatMessages)
        .values({
            userId: user.id,
            channel: parsed.data.channel,
            doctorName: parsed.data.doctorName,
            message: parsed.data.message,
        })
        .returning();
        
        return NextResponse.json(
            { message },
            { status: 201 }
        );
    } catch (error) {
        return serverError(error);
    }
}
