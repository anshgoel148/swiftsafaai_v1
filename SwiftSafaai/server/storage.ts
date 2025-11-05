import type { Job, Worker, InsertJob, InsertWorker, UpdateJob, OTPValidation, AutoAssignResponse } from "@shared/schema";
import { randomUUID } from "crypto";
import { LOCALITIES } from "@shared/schema";

export interface IStorage {
  // Job operations
  createJob(job: InsertJob): Promise<Job>;
  getJobs(): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  updateJob(id: string, update: UpdateJob): Promise<Job | undefined>;
  
  // Worker operations
  createWorker(worker: InsertWorker): Promise<Worker>;
  getWorkers(): Promise<Worker[]>;
  getWorker(id: string): Promise<Worker | undefined>;
  updateWorker(id: string, update: Partial<Worker>): Promise<Worker | undefined>;
  
  // OTP validation
  validateOTP(data: OTPValidation): Promise<{ valid: boolean }>;
  
  // Auto-assignment
  autoAssign(jobId: string): Promise<AutoAssignResponse>;
}

export class MemStorage implements IStorage {
  private jobs: Map<string, Job>;
  private workers: Map<string, Worker>;
  private jobCounter: number;
  private workerCounter: number;

  constructor() {
    this.jobs = new Map();
    this.workers = new Map();
    this.jobCounter = 1;
    this.workerCounter = 1;
    
    // Seed initial workers
    this.seedWorkers();
  }

  private seedWorkers() {
    const workerData = [
      { name: "Rajesh Kumar", phone: "9876543210", locality: "Rajouri Garden" as const },
      { name: "Amit Singh", phone: "9876543211", locality: "Tagore Garden" as const },
      { name: "Vijay Sharma", phone: "9876543212", locality: "Subhash Nagar" as const },
    ];

    workerData.forEach((data) => {
      const id = `W${this.workerCounter++}`;
      const worker: Worker = {
        id,
        ...data,
        online: true,
      };
      this.workers.set(id, worker);
    });
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = `J${this.jobCounter++}`;
    const now = new Date().toISOString();
    const job: Job = {
      id,
      ...insertJob,
      status: "NEW",
      workerId: null,
      createdAt: now,
      updatedAt: now,
    };
    this.jobs.set(id, job);
    return job;
  }

  async getJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async updateJob(id: string, update: UpdateJob): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const updated = {
      ...job,
      ...update,
      updatedAt: new Date().toISOString(),
    };
    this.jobs.set(id, updated);
    return updated;
  }

  async createWorker(insertWorker: InsertWorker): Promise<Worker> {
    const id = `W${this.workerCounter++}`;
    const worker: Worker = {
      id,
      ...insertWorker,
    };
    this.workers.set(id, worker);
    return worker;
  }

  async getWorkers(): Promise<Worker[]> {
    return Array.from(this.workers.values());
  }

  async getWorker(id: string): Promise<Worker | undefined> {
    return this.workers.get(id);
  }

  async updateWorker(id: string, update: Partial<Worker>): Promise<Worker | undefined> {
    const worker = this.workers.get(id);
    if (!worker) return undefined;

    const updated = {
      ...worker,
      ...update,
    };
    this.workers.set(id, updated);
    return updated;
  }

  async validateOTP(data: OTPValidation): Promise<{ valid: boolean }> {
    // Demo OTP is always "2025"
    return { valid: data.otp === "2025" };
  }

  async autoAssign(jobId: string): Promise<AutoAssignResponse> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return { success: false, message: "Job not found" };
    }

    // Find an available worker in the same locality
    const availableWorker = Array.from(this.workers.values()).find(
      (w) => w.online && w.locality === job.locality
    );

    if (!availableWorker) {
      return { success: false, message: "No available workers in this locality" };
    }

    // Update job
    const updated = await this.updateJob(jobId, {
      workerId: availableWorker.id,
      status: "ASSIGNED",
    });

    return {
      success: true,
      jobId: job.id,
      workerId: availableWorker.id,
      message: "Job assigned successfully",
    };
  }
}

export const storage = new MemStorage();
