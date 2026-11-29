import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { doctors } from "./doctors";
import { users } from "./users";

export const chatMessages = pgTable(
  "chat_messages",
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

    patientName: varchar("patient_name", {
      length: 150,
    }).notNull(),

    patientPhone: varchar("patient_phone", {
      length: 20,
    }).notNull(),

    sender: varchar("sender", {
      length: 20,
    }).notNull(),

    message: text("message").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("chat_messages_user_doctor_idx").on(
      table.userId,
      table.doctorId
    ),
  ]
);
