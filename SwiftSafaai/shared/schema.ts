import { z } from "zod";

// Job statuses (server uses UPPERCASE, UI shows lowercase)
export const JOB_STATUSES = ["NEW", "ASSIGNED", "ENROUTE", "ARRIVED", "IN_PROGRESS", "COMPLETED"] as const;
export type JobStatus = typeof JOB_STATUSES[number];

// Task types and pricing
export const TASK_TYPES = {
  sweepmop: { label: "Sweep + Mop (1BHK)", price: 149 },
  utensils: { label: "Utensils Quick Clean", price: 99 },
  bathroom: { label: "Bathroom Quick Clean", price: 149 },
  kitchen: { label: "Kitchen Wipe + Platform", price: 179 },
} as const;

export type TaskType = keyof typeof TASK_TYPES;

// Localities
export const LOCALITIES = ["Rajouri Garden", "Tagore Garden", "Subhash Nagar"] as const;
export type Locality = typeof LOCALITIES[number];

// Worker schema
export const workerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  locality: z.enum(LOCALITIES),
  online: z.boolean(),
});

export const insertWorkerSchema = workerSchema.omit({ id: true });

export type Worker = z.infer<typeof workerSchema>;
export type InsertWorker = z.infer<typeof insertWorkerSchema>;

// Job schema
export const jobSchema = z.object({
  id: z.string(),
  taskType: z.enum(["sweepmop", "utensils", "bathroom", "kitchen"] as const),
  locality: z.enum(LOCALITIES),
  customerName: z.string(),
  customerPhone: z.string(),
  address: z.string(),
  status: z.enum(JOB_STATUSES),
  workerId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertJobSchema = jobSchema.omit({ 
  id: true, 
  status: true, 
  workerId: true, 
  createdAt: true, 
  updatedAt: true 
});

export const updateJobSchema = z.object({
  status: z.enum(JOB_STATUSES).optional(),
  workerId: z.string().nullable().optional(),
});

export type Job = z.infer<typeof jobSchema>;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type UpdateJob = z.infer<typeof updateJobSchema>;

// OTP validation
export const otpValidationSchema = z.object({
  phone: z.string(),
  otp: z.string().length(4),
});

export type OTPValidation = z.infer<typeof otpValidationSchema>;

// API Response types
export type HealthResponse = {
  status: "ok";
  timestamp: string;
};

export type AutoAssignResponse = {
  success: boolean;
  jobId?: string;
  workerId?: string;
  message: string;
};
