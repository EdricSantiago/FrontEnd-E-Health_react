
import { NextResponse } from "next/server";

import { clearSession } from "@/lib/server/auth";
import { logoutAdmin } from "@/lib/server/admin-auth";

import {
    fail,
    serverError,
    validOrigin,
} from "@/lib/server/http";

export async function POST(request: Request) {
    if (!validOrigin(request)) {
        return fail("Origin tidak diizinkan", 403);
    }
    
    try {
        await logoutAdmin();
        await clearSession();
        
        return NextResponse.json({ ok: true });
    } catch (error) {
        return serverError(error);
    }
}
