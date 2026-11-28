import {
  pgTable,
  uuid,
  varchar,
  text,
  date,
  time,
  timestamp,
} from "drizzle-orm/pg-core";

import { doctors } from "./doctors";

export const offlineAppointments = pgTable("offline_appointments", {
  id: uuid("id").defaultRandom().primaryKey(),

  doctorId: uuid("doctor_id")
    .references(() => doctors.id)
    .notNull(),

  patientName: varchar("patient_name", { length: 150 }).notNull(),

  patientPhone: varchar("patient_phone", { length: 20 }).notNull(),

  hospital: varchar("hospital", { length: 150 }).notNull(),

  date: date("date").notNull(),

  time: time("time").notNull(),

  complaint: text("complaint"),

  status: varchar("status", { length: 30 })
    .default("pending")
    .notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});