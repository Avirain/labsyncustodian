import { type Student, type InsertStudent, type DetectionLog, type InsertDetectionLog, type Transaction, type InsertTransaction } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Student operations
  getStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByLrn(lrn: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, updates: Partial<Student>): Promise<Student | undefined>;
  deleteStudent(id: string): Promise<boolean>;

  // Detection log operations
  getDetectionLogs(): Promise<DetectionLog[]>;
  getDetectionLog(id: string): Promise<DetectionLog | undefined>;
  createDetectionLog(log: InsertDetectionLog): Promise<DetectionLog>;
  clearDetectionLogs(): Promise<void>;

  // Transaction operations
  getTransactions(): Promise<Transaction[]>;
  getTransactionsByStudent(studentId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Statistics
  getSystemStats(): Promise<{
    totalStudents: number;
    borrowedItems: number;
    detectionsToday: number;
    lastUpdate: Date;
  }>;
}

export class MemStorage implements IStorage {
  private students: Map<string, Student>;
  private detectionLogs: Map<string, DetectionLog>;
  private transactions: Map<string, Transaction>;

  constructor() {
    this.students = new Map();
    this.detectionLogs = new Map();
    this.transactions = new Map();

    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleStudents: Student[] = [
      {
        id: "1",
        lrn: "123456",
        firstName: "Juan",
        lastName: "Dela Cruz",
        name: "Juan Dela Cruz",
        status: "Returned",
        apparatus: null,
        borrowedAt: null,
        returnedAt: null,
      },
      {
        id: "2",
        lrn: "789012",
        firstName: "Maria",
        lastName: "Santos",
        name: "Maria Santos",
        status: "Borrowed",
        apparatus: "Microscope",
        borrowedAt: new Date("2025-09-01T14:32:00Z"),
        returnedAt: null,
      },
      {
        id: "3",
        lrn: "345678",
        firstName: "Pedro",
        lastName: "Rodriguez",
        name: "Pedro Rodriguez",
        status: "Borrowed",
        apparatus: "Test Tube",
        borrowedAt: new Date("2025-09-01T15:15:00Z"),
        returnedAt: null,
      },
    ];

    sampleStudents.forEach(student => {
      this.students.set(student.id, student);
    });
  }

  async getStudents(): Promise<Student[]> {
    return Array.from(this.students.values());
  }

  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentByLrn(lrn: string): Promise<Student | undefined> {
    return Array.from(this.students.values()).find(
      (student) => student.lrn === lrn,
    );
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = {
      ...insertStudent,
      id,
      name: `${insertStudent.firstName} ${insertStudent.lastName}`, // compute full name
      borrowedAt: null,
      returnedAt: null,
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student | undefined> {
    const student = this.students.get(id);
    if (!student) return undefined;

    const updatedStudent = { ...student, ...updates };
    this.students.set(id, updatedStudent);
    return updatedStudent;
  }

  async deleteStudent(id: string): Promise<boolean> {
    return this.students.delete(id);
  }

  async getDetectionLogs(): Promise<DetectionLog[]> {
    return Array.from(this.detectionLogs.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getDetectionLog(id: string): Promise<DetectionLog | undefined> {
    return this.detectionLogs.get(id);
  }

  async createDetectionLog(insertLog: InsertDetectionLog): Promise<DetectionLog> {
    const id = randomUUID();
    const log: DetectionLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
    };
    this.detectionLogs.set(id, log);
    return log;
  }

  async clearDetectionLogs(): Promise<void> {
    this.detectionLogs.clear();
  }

  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getTransactionsByStudent(studentId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(transaction => transaction.studentId === studentId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      timestamp: new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getSystemStats(): Promise<{
    totalStudents: number;
    borrowedItems: number;
    detectionsToday: number;
    lastUpdate: Date;
  }> {
    const students = Array.from(this.students.values());
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const detectionsToday = Array.from(this.detectionLogs.values())
      .filter(log => new Date(log.timestamp) >= today).length;

    return {
      totalStudents: students.length,
      borrowedItems: students.filter(s => s.status === "Borrowed").length,
      detectionsToday,
      lastUpdate: new Date(),
    };
  }
}

export const storage = new MemStorage();
