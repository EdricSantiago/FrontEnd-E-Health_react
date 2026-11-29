import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { doctors } from "./doctors";
import { doctorSchedules } from "./doctorSchedules";
import { users } from "./users";

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id")
      .defaultRandom()
      .primaryKey(),

    userId: uuid("user_id")
      .references(() => users.id, {
        onDelete: "set null",
      }),

    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id),

    scheduleId: uuid("schedule_id")
      .notNull()
      .references(() => doctorSchedules.id),

    patientName: varchar("patient_name", {
      length: 150,
    }).notNull(),

    patientPhone: varchar("patient_phone", {
      length: 20,
    }).notNull(),

    complaint: text("complaint"),

    status: varchar("status", {
      length: 30,
    })
      .notNull()
      .default("pending"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("bookings_user_idx").on(table.userId),
  ]
);
