import { pgTable, serial, text, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const crimeTypeEnum = pgEnum("crime_type", ["robbery", "theft", "burglary", "assault"]);
export const severityEnum = pgEnum("severity", ["low", "medium", "high", "critical"]);
export const statusEnum = pgEnum("incident_status", ["reported", "investigating", "resolved", "closed"]);

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  crimeType: crimeTypeEnum("crime_type").notNull(),
  description: text("description"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  district: text("district").notNull(),
  location: text("location"),
  severity: severityEnum("severity").notNull(),
  status: statusEnum("status").notNull().default("reported"),
  occurredAt: timestamp("occurred_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertIncidentSchema = createInsertSchema(incidentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateIncidentSchema = z.object({
  crimeType: z.enum(["robbery", "theft", "burglary", "assault"]).optional(),
  description: z.string().optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  status: z.enum(["reported", "investigating", "resolved", "closed"]).optional(),
});

export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidentsTable.$inferSelect;
