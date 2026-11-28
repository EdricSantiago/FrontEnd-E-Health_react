import {
  pgTable,
  uuid,
  date,
  time,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

import { doctors } from "./doctors";

export const doctorSchedules = pgTable("doctor_schedules", {
  id: uuid("id").defaultRandom().primaryKey(),

  doctorId: uuid("doctor_id")
    .references(() => doctors.id)
    .notNull(),

  date: date("date").notNull(),

  startTime: time("start_time").notNull(),

  endTime: time("end_time").notNull(),

  isAvailable: boolean("is_available").default(true).notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});