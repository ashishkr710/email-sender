# Personalized Email Sender — Full-Stack Web Application

Build a production-ready web application that sends personalized emails via SMTP using data from an Excel file. The app features a stunning, modern React frontend and a robust Express backend.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Backend | Node.js + Express + TypeScript |
| Excel Parsing | `xlsx` (SheetJS) |
| Email Sending | `nodemailer` |
| Styling | Vanilla CSS (glassmorphism, gradients, animations) |
| File Upload | `multer` |

> [!IMPORTANT]
> Your requirements mentioned Python libraries (pandas, openpyxl, smtplib) but also specified **Node, Express, React, TypeScript**. This plan uses the Node/React stack with equivalent libraries. Let me know if you actually want a Python CLI app instead.

## Open Questions

1. **SMTP Provider**: Are you using Gmail? The plan assumes Gmail with App Passwords, but can be adapted for Outlook, Yahoo, or custom SMTP servers.
2. **Concurrent vs Sequential**: Should emails be sent one at a time (sequential with delay), or would you like a configurable concurrency option?
3. **Email Body Format**: Should the email body support HTML formatting, or plain text only?

## Proposed Changes

### Project Initialization

Create a monorepo-style project with separate `client/` and `server/` directories, plus a root `package.json` for orchestration.

---

### Backend (`server/`)

The Express server handles file uploads, Excel parsing, email composition, and SMTP sending.

#### [NEW] [server/package.json](file:///e:/Programing/Email Sender/server/package.json)
- Dependencies: `express`, `nodemailer`, `xlsx`, `multer`, `dotenv`, `cors`
- Dev dependencies: `typescript`, `ts-node`, `@types/*`, `nodemon`

#### [NEW] [server/tsconfig.json](file:///e:/Programing/Email Sender/server/tsconfig.json)
- TypeScript config targeting ES2020, Node module resolution

#### [NEW] [server/.env.example](file:///e:/Programing/Email Sender/server/.env.example)
- Template for `SMTP_EMAIL`, `SMTP_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`

#### [NEW] [server/src/index.ts](file:///e:/Programing/Email Sender/server/src/index.ts)
- Express app setup with CORS, JSON parsing, file upload middleware
- Routes registration
- Error handling middleware

#### [NEW] [server/src/routes/email.routes.ts](file:///e:/Programing/Email Sender/server/src/routes/email.routes.ts)
- `POST /api/upload-excel` — Upload and parse Excel file, return preview data
- `POST /api/send-emails` — Trigger email sending with template + SMTP config
- `GET /api/status/:jobId` — Poll sending progress (for real-time updates)

#### [NEW] [server/src/services/excel.service.ts](file:///e:/Programing/Email Sender/server/src/services/excel.service.ts)
- `parseExcelFile(filePath)` — Read `.xlsx` file using `xlsx`, extract rows with Name, Email, Title columns
- Validate required columns exist
- Return typed array of `Recipient` objects
- Validate email format using regex

#### [NEW] [server/src/services/email.service.ts](file:///e:/Programing/Email Sender/server/src/services/email.service.ts)
- `createTransport(config)` — Create nodemailer SMTP transport with TLS (STARTTLS)
- `generateEmail(template, recipient)` — Replace `{name}`, `{title}` placeholders in subject and body
- `sendEmails(recipients, template, config, options)` — Loop through recipients with configurable delay (5-10s default), attach resume if provided, log success/failure
- Graceful error handling per recipient (doesn't abort on individual failures)
- Returns detailed results array

#### [NEW] [server/src/services/job.service.ts](file:///e:/Programing/Email Sender/server/src/services/job.service.ts)
- In-memory job tracking for email sending progress
- Store status per recipient (pending/sent/failed)
- Enable frontend polling for real-time progress

#### [NEW] [server/src/types/index.ts](file:///e:/Programing/Email Sender/server/src/types/index.ts)
- `Recipient` interface: `{ name: string; email: string; title: string }`
- `EmailTemplate` interface: `{ subject: string; body: string }`
- `SmtpConfig` interface: `{ host: string; port: number; email: string; password: string }`
- `SendResult` interface: `{ email: string; status: 'sent' | 'failed'; error?: string }`
- `Job` interface for progress tracking

#### [NEW] [server/src/utils/validators.ts](file:///e:/Programing/Email Sender/server/src/utils/validators.ts)
- `isValidEmail(email)` — RFC-compliant email regex validation
- `validateRecipients(recipients)` — Validate array of recipients, flag invalid ones

---

### Frontend (`client/`)

A stunning React UI with glassmorphism design, smooth animations, and intuitive step-by-step workflow.

#### [NEW] [client/](file:///e:/Programing/Email Sender/client/) (Vite + React + TypeScript)
- Scaffolded with `create-vite`

#### [NEW] [client/src/index.css](file:///e:/Programing/Email Sender/client/src/index.css)
- Design system with CSS custom properties
- Dark theme with vibrant accent colors (indigo/purple gradient palette)
- Glassmorphism card styles
- Smooth animations and transitions
- Google Font: Inter

#### [NEW] [client/src/App.tsx](file:///e:/Programing/Email Sender/client/src/App.tsx)
- Main layout with stepper workflow:
  1. **Upload** — Upload Excel file + optional resume
  2. **Configure** — SMTP settings + email template with live preview
  3. **Preview** — Review recipients and personalized emails
  4. **Send** — Progress tracking with real-time status

#### [NEW] [client/src/components/FileUpload.tsx](file:///e:/Programing/Email Sender/client/src/components/FileUpload.tsx)
- Drag-and-drop file upload zone with animation
- Accept `.xlsx` files for data, `.pdf` for resume
- Show file info after upload

#### [NEW] [client/src/components/SmtpConfig.tsx](file:///e:/Programing/Email Sender/client/src/components/SmtpConfig.tsx)
- Form for SMTP host, port, email, password
- Preset options for Gmail, Outlook, Yahoo
- "Test Connection" button

#### [NEW] [client/src/components/EmailTemplate.tsx](file:///e:/Programing/Email Sender/client/src/components/EmailTemplate.tsx)
- Subject line input with placeholder hints
- Rich body text area
- Live preview panel showing rendered template with sample data

#### [NEW] [client/src/components/RecipientPreview.tsx](file:///e:/Programing/Email Sender/client/src/components/RecipientPreview.tsx)
- Table showing all recipients parsed from Excel
- Email validation indicators (✓/✗)
- Option to exclude specific recipients

#### [NEW] [client/src/components/SendProgress.tsx](file:///e:/Programing/Email Sender/client/src/components/SendProgress.tsx)
- Animated progress bar
- Per-recipient status cards (pending → sending → sent/failed)
- Console-style log output matching the requirement:
  - `✓ Email sent to X`
  - `✗ Failed to send to Y: <error>`

#### [NEW] [client/src/components/Stepper.tsx](file:///e:/Programing/Email Sender/client/src/components/Stepper.tsx)
- Visual step indicator with animated transitions

#### [NEW] [client/src/services/api.ts](file:///e:/Programing/Email Sender/client/src/services/api.ts)
- API client for backend communication
- `uploadExcel()`, `sendEmails()`, `getJobStatus()`

#### [NEW] [client/src/types/index.ts](file:///e:/Programing/Email Sender/client/src/types/index.ts)
- Shared type definitions

---

### Root Configuration

#### [NEW] [package.json](file:///e:/Programing/Email Sender/package.json)
- Root package with scripts:
  - `npm run dev` — Start both client and server concurrently
  - `npm run dev:client` — Start React dev server
  - `npm run dev:server` — Start Express dev server

#### [NEW] [.gitignore](file:///e:/Programing/Email Sender/.gitignore)
- Standard Node.js gitignore + uploads directory

#### [NEW] [sample_data.xlsx](file:///e:/Programing/Email Sender/sample_data.xlsx)
- Example Excel file with sample Name, Email, Title data for testing

---

## UI Design Vision

- **Theme**: Dark mode with deep navy/charcoal background
- **Accents**: Vibrant indigo-to-purple gradient for buttons, progress bars, and highlights
- **Cards**: Glassmorphism effect with subtle blur and border glow
- **Typography**: Inter font from Google Fonts
- **Animations**: Smooth step transitions, pulsing send indicators, slide-in notifications
- **Layout**: Centered stepper workflow, max-width 900px, responsive down to mobile

## Architecture Diagram

```mermaid
graph TB
    subgraph Frontend["React Frontend"]
        A[File Upload] --> B[SMTP Config]
        B --> C[Email Template]
        C --> D[Recipient Preview]
        D --> E[Send & Progress]
    end

    subgraph Backend["Express Backend"]
        F["/api/upload-excel"] --> G[Excel Service]
        H["/api/send-emails"] --> I[Email Service]
        H --> J[Job Service]
        K["/api/status/:jobId"] --> J
    end

    A -->|POST multipart| F
    E -->|POST| H
    E -->|GET poll| K
    G -->|xlsx parse| L[(Excel File)]
    I -->|SMTP/TLS| M[Mail Server]
```

## Verification Plan

### Automated Tests
- Start the dev server and verify both frontend and backend compile without errors
- Test Excel file upload and parsing via the UI
- Verify email template placeholder replacement
- Test with invalid Excel files and email addresses to confirm error handling

### Manual Verification
- Open browser, walk through all 4 steps of the workflow
- Upload sample Excel file and verify data displays correctly
- Send test email to verify SMTP integration works
- Capture screenshots/recording of the complete flow
