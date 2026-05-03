/** Recipient parsed from Excel file */
export interface Recipient {
  name: string;
  email: string;
  title: string;
  company: string;
}

/** Email template with placeholder support */
export interface EmailTemplate {
  subject: string;
  body: string;
}

/** SMTP server configuration */
export interface SmtpConfig {
  host: string;
  port: number;
  email: string;
  password: string;
}

/** Result of sending a single email */
export interface SendResult {
  email: string;
  name: string;
  status: 'pending' | 'sending' | 'sent' | 'failed';
  error?: string;
  timestamp?: string;
}

/** Background email sending job */
export interface Job {
  id: string;
  status: 'scheduled' | 'running' | 'completed';
  total: number;
  results: SendResult[];
  createdAt: Date;
  scheduledTime?: string;
}

/** Request body for the send-emails endpoint */
export interface SendEmailsRequest {
  recipients: Recipient[];
  template: EmailTemplate;
  smtpConfig: SmtpConfig;
  delay: number;
  resumePath?: string;
  scheduledTime?: string;
}
