import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lrn: text("lrn").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  name: text("name").notNull(), // computed field for backward compatibility
  status: text("status").notNull().default("Returned"), // "Borrowed" or "Returned"
  apparatus: text("apparatus"),
  borrowedAt: timestamp("borrowed_at"),
  returnedAt: timestamp("returned_at"),
});

export const detectionLogs = pgTable("detection_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apparatus: text("apparatus").notNull(),
  confidence: integer("confidence").notNull(), // percentage
  timestamp: timestamp("timestamp").notNull().default(sql`now()`),
  imageData: text("image_data"), // base64 encoded image
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  apparatus: text("apparatus").notNull(),
  type: text("type").notNull(), // "borrow" or "return"
  timestamp: timestamp("timestamp").notNull().default(sql`now()`),
  detectionId: varchar("detection_id").references(() => detectionLogs.id),
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  borrowedAt: true,
  returnedAt: true,
});

export const insertDetectionLogSchema = createInsertSchema(detectionLogs).omit({
  id: true,
  timestamp: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  timestamp: true,
});

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type DetectionLog = typeof detectionLogs.$inferSelect;
export type InsertDetectionLog = z.infer<typeof insertDetectionLogSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export const apparatusList = [
  "Microscope",
  "Test Tube", 
  "Beaker",
  "Voltmeter",
  "Thermometer",
  "Flask",
  "Bunsen Burner",
  "Pipette",
  "Petri Dish",
  "Graduated Cylinder"
] as const;

export type ApparatusType = typeof apparatusList[number];
