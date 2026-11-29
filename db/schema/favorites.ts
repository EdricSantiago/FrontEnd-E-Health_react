import { pgTable, serial, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { doctors } from "./doctors";
import { users } from "./users";

export const favoriteDoctors = pgTable(
    "favorite_doctors",
    {
        id: serial("id").primaryKey(),

        userId: uuid("user_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade",
            }),

        doctorId: uuid("doctor_id")
            .notNull()
            .references(() => doctors.id, {
                onDelete: "cascade",
            }),

        createdAt: timestamp("created_at", {
            withTimezone: true,
        })
            .defaultNow()
            .notNull(),
    },
    table => [uniqueIndex("unique_user_favorite_doctor").on(table.userId, table.doctorId)],
);
