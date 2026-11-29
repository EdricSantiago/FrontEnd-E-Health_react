
import {
    pgTable,
    serial,
    uuid,
    varchar,
    text,
    timestamp,
    index,
} from "drizzle-orm/pg-core";

import { users } from "./users";

export const demoChatMessages = pgTable(
    "demo_chat_messages",
    {
        id: serial("id").primaryKey(),
        
        userId: uuid("user_id")
        .notNull()
        .references(() => users.id, {
            onDelete: "cascade",
        }),
        
        channel: varchar("channel", {
            length: 24,
        }).notNull(),
        
        doctorName: varchar("doctor_name", {
            length: 120,
        }).notNull(),
        
        message: text("message").notNull(),
        
        createdAt: timestamp("created_at", {
            withTimezone: true,
        })
        .defaultNow()
        .notNull(),
    },
    (table) => [
        index("demo_chat_user_idx").on(
            table.userId,
            table.channel,
        ),
    ]
);
