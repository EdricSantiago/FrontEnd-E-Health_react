import {
  pgTable,
  uuid,
  varchar,
  text,
  date,
  time,
  timestamp,
} from "drizzle-orm/pg-core";

export const homecare = pgTable("homecare", {
  id: uuid("id").defaultRandom().primaryKey(),

  patientName: varchar("patient_name", { length: 150 }).notNull(),

  patientPhone: varchar("patient_phone", { length: 20 }).notNull(),

  serviceType: varchar("service_type", { length: 100 }).notNull(),

  address: text("address").notNull(),

  date: date("date").notNull(),

  time: time("time").notNull(),

  notes: text("notes"),

  status: varchar("status", { length: 30 })
    .default("pending")
    .notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});