import { NextResponse, connection } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import {
    ADMIN_USERNAME,
    isAdminLoggedIn,
} from "@/lib/server/admin-auth";

export async function GET() {
    await connection();

    try {
        if (await isAdminLoggedIn()) {
            return NextResponse.json({
                user: {
                    id: "hardcoded-admin",
                    username: ADMIN_USERNAME,
                    role: "admin",
                },
            });
        }

        const user = await getSessionUser();

        if (!user) {
            return NextResponse.json(
                { user: null },
                { status: 401 }
            );
        }

        return NextResponse.json({
            user: {
                ...user,
                role: "user",
            },
        });
    } catch (error) {
        console.error("Gagal memeriksa sesi:", error);

        return NextResponse.json(
            { user: null },
            { status: 503 }
        );
    }
}