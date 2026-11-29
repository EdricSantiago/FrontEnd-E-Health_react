import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema";

import {
    createSession,
    clearSession,
    verifyPassword,
} from "@/lib/server/auth";

import {
    ADMIN_USERNAME,
    checkAdminLogin,
    createAdminSession,
    logoutAdmin,
} from "@/lib/server/admin-auth";

import {
    fail,
    serverError,
    validOrigin,
} from "@/lib/server/http";

const input = z.object({
    username: z.string().min(1).max(32),
    password: z.string().min(1),
});

export async function POST(request: Request) {
    if (!validOrigin(request)) {
        return fail("Origin tidak diizinkan", 403);
    }
    
    try {
        const parsed = input.safeParse(await request.json());
        
        if (!parsed.success) {
            return fail("Masukkan username dan password", 400);
        }
        
        const username = parsed.data.username
        .trim()
        .toLowerCase();
        
        const password = parsed.data.password;
        
        if (username === ADMIN_USERNAME) {
            if (!checkAdminLogin(username, password)) {
                return fail(
                    "Username atau password tidak sesuai",
                    401
                );
            }
            
            
            await clearSession();
            
            
            await createAdminSession();
            
            return NextResponse.json({
                user: {
                    id: "hardcoded-admin",
                    username: ADMIN_USERNAME,
                    role: "admin",
                },
            });
        }
        
        
        const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);
        
        if (
            !user ||
            !verifyPassword(password, user.passwordHash)
        ) {
            return fail(
                "Username atau password tidak sesuai",
                401
            );
        }
        
        
        await logoutAdmin();
        
        await createSession(user.id);
        
        return NextResponse.json({
            user: {
                id: user.id,
                username: user.username,
                role: "user",
            },
        });
    } catch (error) {
        return serverError(error);
    }
}
