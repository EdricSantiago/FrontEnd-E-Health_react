import { pgTable, uuid, varchar, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';
export const users = pgTable('users', {
    id:uuid('id').defaultRandom().primaryKey(),
    username:varchar('username',{length:32}).notNull().unique(),
    passwordHash:text('password_hash').notNull(),
    createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});
export const sessions=pgTable('sessions',{
    id:uuid('id').defaultRandom().primaryKey(),
    userId:uuid('user_id').notNull().references(()=>users.id,{onDelete:'cascade'}),
    tokenHash:varchar('token_hash',{length:64}).notNull().unique(),
    expiresAt:timestamp('expires_at',{withTimezone:true}).notNull(),
    createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});
export const profiles=pgTable('profiles',{
    userId:uuid('user_id').primaryKey().references(()=>users.id,{onDelete:'cascade'}),
    fullName:varchar('full_name',{length:120}).notNull().default(''),
    gender:varchar('gender',{length:32}),
    age:integer('age'),
});
export const settings=pgTable('settings',{
    userId:uuid('user_id').primaryKey().references(()=>users.id,{onDelete:'cascade'}),
    language:varchar('language',{length:2}).notNull().default('id'),
    notifications:boolean('notifications').notNull().default(true),
    sound:boolean('sound').notNull().default(true),
    saveHistory:boolean('save_history').notNull().default(true),
});
