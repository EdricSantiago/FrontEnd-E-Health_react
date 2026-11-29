import { pgTable, serial, uuid, integer, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { users } from './users';
import { doctors } from './doctors';

// Each favorite belongs to the signed-in user. The unique index prevents duplicates.
export const favoriteDoctors = pgTable('favorite_doctors', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  doctorId: integer('doctor_id').notNull().references(() => doctors.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, table => [uniqueIndex('unique_user_favorite_doctor').on(table.userId, table.doctorId)]);
