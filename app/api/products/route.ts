import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { serverError } from "@/lib/server/http";
export async function GET() {
  try {
    return NextResponse.json({ products: await db.select().from(products) });
  } catch (e) {
    return serverError(e);
  }
}
