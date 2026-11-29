import { pgTable,serial,uuid,varchar,text,integer,timestamp } from 'drizzle-orm/pg-core';
import { users } from './users';

export const bmiRecords=pgTable('bmi_records',{
 id:uuid('id').defaultRandom().primaryKey(),userId:uuid('user_id').notNull().references(()=>users.id,{onDelete:'cascade'}),heightCm:integer('height_cm').notNull(),weightKg:integer('weight_kg').notNull(),bmi:varchar('bmi',{length:10}).notNull(),category:varchar('category',{length:45}).notNull(),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});

export const insuranceApplications=pgTable('insurance_applications',{
 id:uuid('id').defaultRandom().primaryKey(),userId:uuid('user_id').notNull().references(()=>users.id,{onDelete:'cascade'}),name:varchar('name',{length:120}).notNull(),age:integer('age').notNull(),plan:varchar('plan',{length:20}).notNull(),participants:integer('participants').notNull(),total:integer('total').notNull(),status:varchar('status',{length:32}).notNull().default('application_demo'),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});

export const chatMessages=pgTable('chat_messages',{
 id:serial('id').primaryKey(),userId:uuid('user_id').notNull().references(()=>users.id,{onDelete:'cascade'}),channel:varchar('channel',{length:24}).notNull(),doctorName:varchar('doctor_name',{length:120}).notNull(),message:text('message').notNull(),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});