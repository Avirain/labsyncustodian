import { apiRequest } from "./queryClient";
import { Student, DetectionLog, Transaction } from "@shared/schema";

export const api = {
  // Student operations
  getStudents: (): Promise<Student[]> => 
    fetch("/api/students").then(res => res.json()),
  
  createStudent: (student: Omit<Student, "id" | "borrowedAt" | "returnedAt">): Promise<Student> =>
    apiRequest("POST", "/api/students", student).then(res => res.json()),
  
  updateStudent: (id: string, updates: Partial<Student>): Promise<Student> =>
    apiRequest("PATCH", `/api/students/${id}`, updates).then(res => res.json()),

  // Detection operations
  getDetectionLogs: (): Promise<DetectionLog[]> =>
    fetch("/api/detection-logs").then(res => res.json()),
  
  startDetection: (confidenceThreshold: number): Promise<any> =>
    apiRequest("POST", "/api/detect", { confidenceThreshold }).then(res => res.json()),
  
  clearDetectionLogs: (): Promise<void> =>
    apiRequest("DELETE", "/api/detection-logs", {}).then(() => {}),

  // Transaction operations
  getTransactions: (): Promise<Transaction[]> =>
    fetch("/api/transactions").then(res => res.json()),
  
  createTransaction: (transaction: Omit<Transaction, "id" | "timestamp">): Promise<Transaction> =>
    apiRequest("POST", "/api/transactions", transaction).then(res => res.json()),

  // System stats
  getSystemStats: (): Promise<any> =>
    fetch("/api/stats").then(res => res.json()),

  // Export operations
  exportStudents: (): Promise<Blob> =>
    fetch("/api/export/students").then(res => res.blob()),
  
  exportDetectionLogs: (): Promise<Blob> =>
    fetch("/api/export/detection-logs").then(res => res.blob()),
};
