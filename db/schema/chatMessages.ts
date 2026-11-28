import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { doctors } from "./doctors";

export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").defaultRandom().primaryKey(),

  doctorId: uuid("doctor_id")
    .references(() => doctors.id)
    .notNull(),

  patientName: varchar("patient_name", { length: 150 }).notNull(),

  patientPhone: varchar("patient_phone", { length: 20 }).notNull(),

  sender: varchar("sender", { length: 20 }).notNull(),

  message: text("message").notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});