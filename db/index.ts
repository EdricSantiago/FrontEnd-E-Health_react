import "server-only";
import { drizzle } from "drizzle-orm/neon-http";
export * from "./schema/demoChat";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL belum dikonfigurasi");
}

export const db = drizzle(databaseUrl);
