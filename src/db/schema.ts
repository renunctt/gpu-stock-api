import {
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

export const userRole = pgEnum('user_role', ['admin', 'customer'])

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRole('role').notNull().default('customer'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export const gpus = pgTable('gpus', {
  id: uuid('id').defaultRandom().primaryKey(),
  brand: varchar('brand', { length: 50 }).notNull(),
  model: varchar('model', { length: 100 }).notNull(),
  memoryGb: integer('memory_gb').notNull(),
  price: numeric('price', { precision: 12, scale: 2, mode: 'number' }).notNull(),
  stock: integer('stock').notNull().default(0),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Gpu = typeof gpus.$inferSelect
export type NewGpu = typeof gpus.$inferInsert
export type UserRole = (typeof userRole.enumValues)[number]
