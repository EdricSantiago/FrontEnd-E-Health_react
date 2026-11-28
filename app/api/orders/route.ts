import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products, orders, orderItems } from "@/db/schema";
import { getSessionUser } from "@/lib/server/auth";
import { fail, serverError, validOrigin } from "@/lib/server/http";
const input = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(40),
});
export async function POST(req: Request) {
  if (!validOrigin(req)) return fail("Origin tidak diizinkan", 403);
  try {
    const u = await getSessionUser();
    if (!u) return fail("Harus login", 401);
    const p = input.safeParse(await req.json());
    if (!p.success) return fail("Keranjang tidak valid");
    const ids = p.data.items.map((i) => i.productId);
    if (new Set(ids).size !== ids.length) return fail("Produk duplikat");
    const found = await db
      .select()
      .from(products)
      .where(inArray(products.id, ids));
    if (found.length !== ids.length)
      return fail("Beberapa produk tidak tersedia");
    const total = p.data.items.reduce(
      (acc, i) =>
        acc + found.find((x) => x.id === i.productId)!.price * i.quantity,
      0,
    );
    const id = randomUUID();
    await db.batch([
      db
        .insert(orders)
        .values({ id, userId: u.id, total, status: "demo_unpaid" }),
      db
        .insert(orderItems)
        .values(
          p.data.items.map((i) => ({
            orderId: id,
            productId: i.productId,
            quantity: i.quantity,
            unitPrice: found.find((x) => x.id === i.productId)!.price,
          })),
        ),
    ]);
    return NextResponse.json(
      { order: { id, total, status: "demo_unpaid" } },
      { status: 201 },
    );
  } catch (e) {
    return serverError(e);
  }
}
