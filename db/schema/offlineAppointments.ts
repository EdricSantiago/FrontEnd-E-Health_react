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

  hospital: varchar("clinic_location", { length: 255 }).notNull(),

  date: date("appointment_date").notNull(),

  time: time("appointment_time").notNull(),

  complaint: text("notes"),

  status: varchar("status", { length: 30 })
    .default("pending")
    .notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});