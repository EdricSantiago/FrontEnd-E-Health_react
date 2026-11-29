import { db } from "@/db";
import { products } from "@/db/schema";
import { serverError } from "@/lib/server/http";
import { NextResponse, connection } from "next/server";

export async function GET() {
    await connection();

    try {
        const data = await db.select().from(products);

        return NextResponse.json({
            products: data,
        });
    } catch (error) {
        return serverError(error);
    }
}
