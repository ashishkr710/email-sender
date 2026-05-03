import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { parseExcelFile } from '../services/excel.service';
import {
  createTransport,
  generateEmail,
  sendSingleEmail,
} from '../services/email.service';
import {
  createJob,
  updateJobResult,
  completeJob,
  startJob,
  getJob,
} from '../services/job.service';
import { validateRecipients } from '../utils/validators';
import { SendEmailsRequest } from '../types';

const router = Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads — preserve original filenames
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowedExtensions = ['.xlsx', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only .xlsx and .pdf files are allowed.'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

/**
 * POST /api/upload-excel
 * Upload and parse an Excel file, returning recipient data
 */
router.post(
  '/upload-excel',
  upload.single('excel'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file uploaded' });
        return;
      }

      const result = parseExcelFile(req.file.path);
      res.json({ success: true, ...result });
    } catch (err: any) {
      next(err);
    }
  }
);

/**
 * POST /api/upload-resume
 * Upload a resume PDF for attachment
 */
router.post(
  '/upload-resume',
  upload.single('resume'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file uploaded' });
        return;
      }

      res.json({
        success: true,
        filePath: req.file.path,
        fileName: req.file.originalname,
      });
    } catch (err: any) {
      next(err);
    }
  }
);

/**
 * POST /api/test-connection
 * Test SMTP connection with provided credentials
 */
router.post('/test-connection', async (req: Request, res: Response) => {
  try {
    const { smtpConfig } = req.body;
    const transport = createTransport(smtpConfig);
    await transport.verify();
    res.json({ success: true, message: 'SMTP connection successful!' });
  } catch (err: any) {
    res.json({ success: false, message: `Connection failed: ${err.message}` });
  }
});

/**
 * POST /api/send-emails
 * Start sending personalized emails in the background.
 * Returns a job ID for progress tracking.
 */
router.post('/send-emails', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      recipients,
      template,
      smtpConfig,
      delay = 5000,
      resumePath,
      scheduledTime,
    } = req.body as SendEmailsRequest;

    // Validate recipients
    const { valid, invalid } = validateRecipients(recipients);

    // Create a background job (with optional schedule)
    const job = createJob(valid.length + invalid.length, scheduledTime);

    // Immediately mark invalid recipients as failed
    invalid.forEach(({ recipient, reason }) => {
      updateJobResult(job.id, {
        email: recipient.email || '(empty)',
        name: recipient.name || '(empty)',
        status: 'failed',
        error: reason,
        timestamp: new Date().toISOString(),
      });
    });

    // Send response immediately with job ID
    res.json({
      success: true,
      jobId: job.id,
      totalValid: valid.length,
      totalInvalid: invalid.length,
    });

    // Process emails in the background (async, non-blocking)
    (async () => {
      // If scheduled, wait until the scheduled time
      if (scheduledTime) {
        const waitMs = new Date(scheduledTime).getTime() - Date.now();
        if (waitMs > 0) {
          console.log(`⏰ Job ${job.id} scheduled for ${scheduledTime} (waiting ${Math.round(waitMs / 1000)}s)`);
          await new Promise((resolve) => setTimeout(resolve, waitMs));
        }
        startJob(job.id);
        console.log(`▶ Job ${job.id} starting now`);
      }

      const transport = createTransport(smtpConfig);

      for (let i = 0; i < valid.length; i++) {
        const recipient = valid[i];
        const { subject, body } = generateEmail(template, recipient);

        try {
          // Mark as "sending"
          updateJobResult(job.id, {
            email: recipient.email,
            name: recipient.name,
            status: 'sending',
            timestamp: new Date().toISOString(),
          });

          await sendSingleEmail(
            transport,
            smtpConfig.email,
            recipient.email,
            subject,
            body,
            resumePath
          );

          // Mark as "sent"
          updateJobResult(job.id, {
            email: recipient.email,
            name: recipient.name,
            status: 'sent',
            timestamp: new Date().toISOString(),
          });

          console.log(`✓ Email sent to ${recipient.name} (${recipient.email})`);
        } catch (err: any) {
          // Mark as "failed"
          updateJobResult(job.id, {
            email: recipient.email,
            name: recipient.name,
            status: 'failed',
            error: err.message,
            timestamp: new Date().toISOString(),
          });

          console.log(
            `✗ Failed to send to ${recipient.name} (${recipient.email}): ${err.message}`
          );
        }

        // Delay between emails to avoid spam detection (skip after last)
        if (i < valid.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }

      // Mark job as completed
      completeJob(job.id);
      console.log(`📧 Job ${job.id} completed`);
    })();
  } catch (err: any) {
    next(err);
  }
});

/**
 * GET /api/status/:jobId
 * Get the current status and progress of an email sending job
 */
router.get('/status/:jobId', (req: Request, res: Response) => {
  const job = getJob(req.params.jobId);
  if (!job) {
    res.status(404).json({ success: false, message: 'Job not found' });
    return;
  }
  res.json({ success: true, job });
});

export { router as emailRoutes };
