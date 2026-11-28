import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const doctors = pgTable("doctors", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 150 }).notNull(),

  specialty: varchar("specialty", { length: 100 }).notNull(),

  hospital: varchar("hospital", { length: 150 }),

  experience: integer("experience").notNull(),

  price: integer("price").notNull(),

  rating: integer("rating").default(0),

  image: text("image"),

  description: text("description"),

  isActive: boolean("is_active").default(true).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow().notNull(),
});