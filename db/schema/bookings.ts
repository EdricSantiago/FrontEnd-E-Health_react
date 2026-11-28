import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { doctors } from "./doctors";
import { doctorSchedules } from "./doctorSchedules";

export const bookings = pgTable("bookings", {
  id: uuid("id").defaultRandom().primaryKey(),

  doctorId: uuid("doctor_id")
    .references(() => doctors.id)
    .notNull(),

  scheduleId: uuid("schedule_id")
    .references(() => doctorSchedules.id)
    .notNull(),

  patientName: varchar("patient_name", { length: 150 }).notNull(),

  patientPhone: varchar("patient_phone", { length: 20 }).notNull(),

  complaint: text("complaint"),

  status: varchar("status", { length: 30 })
    .default("pending")
    .notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});