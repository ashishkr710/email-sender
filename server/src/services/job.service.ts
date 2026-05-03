import { Job, SendResult } from '../types';

/** In-memory store for email sending jobs */
const jobs: Map<string, Job> = new Map();

/**
 * Generate a unique job ID
 */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

/**
 * Create a new job to track email sending progress
 */
export function createJob(total: number): Job {
  const job: Job = {
    id: generateId(),
    status: 'running',
    total,
    results: [],
    createdAt: new Date(),
  };
  jobs.set(job.id, job);
  return job;
}

/**
 * Update or add a result for a specific recipient in a job.
 * If the recipient already has a result, it is updated in place.
 */
export function updateJobResult(jobId: string, result: SendResult): void {
  const job = jobs.get(jobId);
  if (!job) return;

  const existingIndex = job.results.findIndex((r) => r.email === result.email);
  if (existingIndex >= 0) {
    job.results[existingIndex] = result;
  } else {
    job.results.push(result);
  }
}

/**
 * Mark a job as completed
 */
export function completeJob(jobId: string): void {
  const job = jobs.get(jobId);
  if (!job) return;
  job.status = 'completed';
}

/**
 * Retrieve a job by ID
 */
export function getJob(jobId: string): Job | undefined {
  return jobs.get(jobId);
}
