import type { Job, Worker, InsertJob, UpdateJob, OTPValidation, AutoAssignResponse, HealthResponse } from "@shared/schema";
import { LOCALITIES } from "@shared/schema";

// Mock Provider - Offline fallback with in-memory storage
export class MockProvider {
  private jobs: Job[] = [];
  private workers: Worker[] = [];
  private jobIdCounter = 1;
  private workerIdCounter = 1;

  constructor() {
    this.seedWorkers();
  }

  private seedWorkers() {
    // Seed 3 online workers in the three localities
    const workerNames = ["Rajesh Kumar", "Amit Singh", "Vijay Sharma"];
    const phones = ["9876543210", "9876543211", "9876543212"];

    LOCALITIES.forEach((locality, index) => {
      this.workers.push({
        id: `W${this.workerIdCounter++}`,
        name: workerNames[index],
        phone: phones[index],
        locality,
        online: true,
      });
    });
  }

  async healthz(): Promise<HealthResponse> {
    return { status: "ok", timestamp: new Date().toISOString() };
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const job: Job = {
      id: `J${this.jobIdCounter++}`,
      ...insertJob,
      status: "NEW",
      workerId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.jobs.push(job);

    // Auto-assign after 2 seconds
    setTimeout(() => this.simulateAutoAssign(job.id), 2000);

    return job;
  }

  async getJobs(): Promise<Job[]> {
    return [...this.jobs].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.find(j => j.id === id);
  }

  async updateJob(id: string, update: UpdateJob): Promise<Job | undefined> {
    const job = this.jobs.find(j => j.id === id);
    if (!job) return undefined;

    Object.assign(job, update);
    job.updatedAt = new Date().toISOString();
    return job;
  }

  async createWorker(insertWorker: { name: string; phone: string; locality: string; online: boolean }): Promise<Worker> {
    const worker: Worker = {
      id: `W${this.workerIdCounter++}`,
      ...insertWorker,
      locality: insertWorker.locality as any,
    };
    this.workers.push(worker);
    return worker;
  }

  async getWorkers(): Promise<Worker[]> {
    return [...this.workers];
  }

  async updateWorker(id: string, update: Partial<Worker>): Promise<Worker | undefined> {
    const worker = this.workers.find(w => w.id === id);
    if (!worker) return undefined;

    Object.assign(worker, update);
    return worker;
  }

  async validateOTP(data: OTPValidation): Promise<{ valid: boolean }> {
    // Demo OTP is always "2025"
    return { valid: data.otp === "2025" };
  }

  async autoAssign(jobId: string): Promise<AutoAssignResponse> {
    const job = this.jobs.find(j => j.id === jobId);
    if (!job) {
      return { success: false, message: "Job not found" };
    }

    const availableWorker = this.workers.find(
      w => w.online && w.locality === job.locality
    );

    if (!availableWorker) {
      return { success: false, message: "No available workers" };
    }

    job.workerId = availableWorker.id;
    job.status = "ASSIGNED";
    job.updatedAt = new Date().toISOString();

    // Simulate progression
    this.simulateProgression(job.id);

    return {
      success: true,
      jobId: job.id,
      workerId: availableWorker.id,
      message: "Job assigned successfully",
    };
  }

  private async simulateAutoAssign(jobId: string) {
    await this.autoAssign(jobId);
  }

  private simulateProgression(jobId: string) {
    const progressionSteps = [
      { status: "ENROUTE" as const, delay: 3000 },
      { status: "ARRIVED" as const, delay: 5000 },
      { status: "IN_PROGRESS" as const, delay: 7000 },
    ];

    progressionSteps.forEach(({ status, delay }) => {
      setTimeout(() => {
        const job = this.jobs.find(j => j.id === jobId);
        if (job && job.status !== "COMPLETED") {
          job.status = status;
          job.updatedAt = new Date().toISOString();
        }
      }, delay);
    });
  }
}
