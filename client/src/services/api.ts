import { Recipient, SmtpConfig, EmailTemplate, Job } from '../types';

const API_BASE = 'http://localhost:3001/api';

export async function uploadExcel(file: File): Promise<{ success: boolean; recipients?: Recipient[]; errors?: string[]; message?: string }> {
  const formData = new FormData();
  formData.append('excel', file);
  const res = await fetch(`${API_BASE}/upload-excel`, { method: 'POST', body: formData });
  return res.json();
}

export async function uploadResume(file: File): Promise<{ success: boolean; filePath?: string; fileName?: string; message?: string }> {
  const formData = new FormData();
  formData.append('resume', file);
  const res = await fetch(`${API_BASE}/upload-resume`, { method: 'POST', body: formData });
  return res.json();
}

export async function testConnection(smtpConfig: SmtpConfig): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/test-connection`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ smtpConfig }),
  });
  return res.json();
}

export async function sendEmails(payload: {
  recipients: Recipient[];
  template: EmailTemplate;
  smtpConfig: SmtpConfig;
  delay: number;
  resumePath?: string;
  scheduledTime?: string;
}): Promise<{ success: boolean; jobId?: string; totalValid?: number; totalInvalid?: number; message?: string }> {
  const res = await fetch(`${API_BASE}/send-emails`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function getJobStatus(jobId: string): Promise<{ success: boolean; job?: Job; message?: string }> {
  const res = await fetch(`${API_BASE}/status/${jobId}`);
  return res.json();
}
