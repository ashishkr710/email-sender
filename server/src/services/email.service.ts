import nodemailer from 'nodemailer';
import { SmtpConfig, EmailTemplate, Recipient } from '../types';
import path from 'path';
import fs from 'fs';

/**
 * Create a nodemailer SMTP transport with STARTTLS support
 */
export function createTransport(config: SmtpConfig): nodemailer.Transporter {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465, // SSL for port 465, STARTTLS for others
    auth: {
      user: config.email,
      pass: config.password,
    },
    tls: {
      rejectUnauthorized: false, // Allow self-signed certificates
    },
  });
}

/**
 * Replace placeholders {name}, {title}, {company}, {email} in the email template
 * with actual recipient data
 */
export function generateEmail(
  template: EmailTemplate,
  recipient: Recipient
): { subject: string; body: string } {
  const replacePlaceholders = (text: string): string => {
    return text
      .replace(/{name}/gi, recipient.name)
      .replace(/{title}/gi, recipient.title)
      .replace(/{company}/gi, recipient.company)
      .replace(/{email}/gi, recipient.email);
  };

  return {
    subject: replacePlaceholders(template.subject),
    body: replacePlaceholders(template.body).replace(/\n/g, '<br>'),
  };
}

/**
 * Send a single email with optional PDF attachment
 */
export async function sendSingleEmail(
  transport: nodemailer.Transporter,
  from: string,
  to: string,
  subject: string,
  body: string,
  resumePath?: string
): Promise<void> {
  const mailOptions: nodemailer.SendMailOptions = {
    from,
    to,
    subject,
    html: body,
    attachments: [],
  };

  // Attach resume PDF if provided and exists on disk
  if (resumePath && fs.existsSync(resumePath)) {
    (mailOptions.attachments as any[]).push({
      filename: path.basename(resumePath),
      path: resumePath,
    });
  }

  await transport.sendMail(mailOptions);
}
