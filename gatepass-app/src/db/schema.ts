import { pgTable, text, timestamp, uuid, pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["security", "admin", "ceo"]);
export const statusEnum = pgEnum("status", [
  "pending",
  "approved",
  "rejected",
  "out",
  "returned",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const vehicleRequests = pgTable("vehicle_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  plate: text("plate").notNull(),
  model: text("model"),
  driver: text("driver").notNull(),
  destination: text("destination").notNull(),
  purpose: text("purpose").notNull(),
  status: statusEnum("status").notNull().default("pending"),

  requestedById: uuid("requested_by_id").references(() => users.id),
  requestedByName: text("requested_by_name").notNull(),
  requestedAt: timestamp("requested_at", { withTimezone: true }).defaultNow().notNull(),

  approvedById: uuid("approved_by_id").references(() => users.id),
  approvedByName: text("approved_by_name"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),

  rejectedById: uuid("rejected_by_id").references(() => users.id),
  rejectedByName: text("rejected_by_name"),
  rejectedAt: timestamp("rejected_at", { withTimezone: true }),
  rejectReason: text("reject_reason"),

  gateOutById: uuid("gate_out_by_id").references(() => users.id),
  gateOutByName: text("gate_out_by_name"),
  gateOutAt: timestamp("gate_out_at", { withTimezone: true }),

  gateInById: uuid("gate_in_by_id").references(() => users.id),
  gateInByName: text("gate_in_by_name"),
  gateInAt: timestamp("gate_in_at", { withTimezone: true }),
});

export type User = typeof users.$inferSelect;
export type VehicleRequest = typeof vehicleRequests.$inferSelect;
export type NewVehicleRequest = typeof vehicleRequests.$inferInsert;
