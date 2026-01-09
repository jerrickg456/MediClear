import { db } from "./db";
import {
  reports,
  type InsertReport,
  type Report,
} from "@shared/schema";

export interface IStorage {
  createReport(report: InsertReport): Promise<Report>;
  getReports(): Promise<Report[]>;
}

export class DatabaseStorage implements IStorage {
  async createReport(report: InsertReport): Promise<Report> {
    if (!db) {
      console.log("Database not configured, skipping report storage");
      return { id: 0, ...report, createdAt: new Date() } as Report;
    }
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReports(): Promise<Report[]> {
    if (!db) {
      console.log("Database not configured, returning empty reports");
      return [];
    }
    return await db.select().from(reports).orderBy(reports.createdAt);
  }
}

export const storage = new DatabaseStorage();
