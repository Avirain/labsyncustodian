import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudentSchema, insertDetectionLogSchema, insertTransactionSchema, DetectionLog } from "@shared/schema";
import { spawn } from "child_process";
import path from "path";
import ExcelJS from "exceljs";
import fs from "fs/promises";

// Function to create/update Excel record for high confidence detections
async function createExcelRecord(detectionLog: DetectionLog) {
  const filePath = path.join(process.cwd(), "high-confidence-detections.xlsx");
  
  let workbook: ExcelJS.Workbook;
  
  try {
    // Try to read existing workbook
    const buffer = await fs.readFile(filePath);
    workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
  } catch (error) {
    // Create new workbook if file doesn't exist
    workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("High Confidence Detections");
    
    // Set up headers
    worksheet.columns = [
      { header: "Timestamp", key: "timestamp", width: 20 },
      { header: "Apparatus", key: "apparatus", width: 20 },
      { header: "Confidence (%)", key: "confidence", width: 15 },
      { header: "Detection ID", key: "id", width: 30 },
    ];
  }
  
  const worksheet = workbook.getWorksheet("High Confidence Detections") || workbook.addWorksheet("High Confidence Detections");
  
  // Add new detection record
  worksheet.addRow({
    timestamp: detectionLog.timestamp.toISOString(),
    apparatus: detectionLog.apparatus,
    confidence: detectionLog.confidence,
    id: detectionLog.id,
  });
  
  // Save the workbook
  await workbook.xlsx.writeFile(filePath);
  console.log(`High confidence detection recorded to Excel: ${detectionLog.apparatus} (${detectionLog.confidence}%)`);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Student routes
  app.get("/api/students", async (req, res) => {
    try {
      const students = await storage.getStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch students", error: error.message });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validatedData);
      res.status(201).json(student);
    } catch (error) {
      res.status(400).json({ message: "Invalid student data", error: error.message });
    }
  });

  app.patch("/api/students/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const student = await storage.updateStudent(id, req.body);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Failed to update student", error: error.message });
    }
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`Attempting to delete student with ID: ${id}`);
      const deleted = await storage.deleteStudent(id);
      console.log(`Delete result: ${deleted}`);
      if (!deleted) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json({ message: "Student deleted successfully" });
    } catch (error) {
      console.error("Delete error:", error);
      res.status(500).json({ message: "Failed to delete student", error: error.message });
    }
  });

  // Detection routes
  app.get("/api/detection-logs", async (req, res) => {
    try {
      const logs = await storage.getDetectionLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch detection logs", error: error.message });
    }
  });

  app.post("/api/detection-logs", async (req, res) => {
    try {
      const validatedData = insertDetectionLogSchema.parse(req.body);
      const log = await storage.createDetectionLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid detection log data", error: error.message });
    }
  });

  app.delete("/api/detection-logs", async (req, res) => {
    try {
      await storage.clearDetectionLogs();
      res.json({ message: "Detection logs cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear detection logs", error: error.message });
    }
  });

  // YOLO detection route
  app.post("/api/detect", async (req, res) => {
    try {
      const { confidenceThreshold = 50 } = req.body;
      
      const pythonProcess = spawn("python3", [
        path.join(process.cwd(), "server", "yolo-detection.py"),
        "--confidence", confidenceThreshold.toString()
      ]);

      let result = "";
      let error = "";

      pythonProcess.stdout.on("data", (data) => {
        result += data.toString();
      });

      pythonProcess.stderr.on("data", (data) => {
        error += data.toString();
      });

      pythonProcess.on("close", async (code) => {
        if (code === 0) {
          try {
            const detectionResult = JSON.parse(result);
            
            // Log the detection and create Excel record if confidence >= 50%
            if (detectionResult.detected && detectionResult.confidence >= 50) {
              const detectionLog = await storage.createDetectionLog({
                apparatus: detectionResult.apparatus,
                confidence: detectionResult.confidence,
                imageData: detectionResult.imageData,
              });

              // Automatically create Excel record for high confidence detections
              try {
                await createExcelRecord(detectionLog);
              } catch (excelError) {
                console.error("Failed to create Excel record:", excelError);
              }
            } else if (detectionResult.detected) {
              // Still log detections below 50% but don't record to Excel
              await storage.createDetectionLog({
                apparatus: detectionResult.apparatus,
                confidence: detectionResult.confidence,
                imageData: detectionResult.imageData,
              });
            }
            
            res.json(detectionResult);
          } catch (parseError) {
            res.status(500).json({ message: "Failed to parse detection result", error: parseError.message });
          }
        } else {
          res.status(500).json({ message: "YOLO detection failed", error });
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to start detection", error: error.message });
    }
  });

  // Transaction routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transactions", error: error.message });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(validatedData);
      
      // Update student status
      const student = await storage.getStudent(validatedData.studentId);
      if (student) {
        if (validatedData.type === "borrow") {
          await storage.updateStudent(student.id, {
            status: "Borrowed",
            apparatus: validatedData.apparatus,
            borrowedAt: new Date(),
            returnedAt: null,
          });
        } else {
          await storage.updateStudent(student.id, {
            status: "Returned",
            apparatus: null,
            borrowedAt: null,
            returnedAt: new Date(),
          });
        }
      }
      
      res.status(201).json(transaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid transaction data", error: error.message });
    }
  });

  // System stats route
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch system stats", error: error.message });
    }
  });

  // Excel export routes
  app.get("/api/export/students", async (req, res) => {
    try {
      const students = await storage.getStudents();
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Students");

      worksheet.columns = [
        { header: "LRN", key: "lrn", width: 15 },
        { header: "Name", key: "name", width: 25 },
        { header: "Status", key: "status", width: 15 },
        { header: "Apparatus", key: "apparatus", width: 20 },
        { header: "Borrowed At", key: "borrowedAt", width: 20 },
        { header: "Returned At", key: "returnedAt", width: 20 },
      ];

      students.forEach(student => {
        worksheet.addRow({
          lrn: student.lrn,
          name: student.name,
          status: student.status,
          apparatus: student.apparatus || "-",
          borrowedAt: student.borrowedAt ? student.borrowedAt.toISOString() : "-",
          returnedAt: student.returnedAt ? student.returnedAt.toISOString() : "-",
        });
      });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=students.xlsx");
      
      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      res.status(500).json({ message: "Failed to export students", error: error.message });
    }
  });

  app.get("/api/export/detection-logs", async (req, res) => {
    try {
      const logs = await storage.getDetectionLogs();
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Detection Logs");

      worksheet.columns = [
        { header: "Timestamp", key: "timestamp", width: 20 },
        { header: "Apparatus", key: "apparatus", width: 20 },
        { header: "Confidence (%)", key: "confidence", width: 15 },
      ];

      logs.forEach(log => {
        worksheet.addRow({
          timestamp: log.timestamp.toISOString(),
          apparatus: log.apparatus,
          confidence: log.confidence,
        });
      });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=detection-logs.xlsx");
      
      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      res.status(500).json({ message: "Failed to export detection logs", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
