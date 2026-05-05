<![CDATA[<div align="center">

# 📧 Email Sender

**A full-stack web application for sending personalized bulk emails at scale with style.**

Upload an Excel file, configure your SMTP credentials, customize your email template with dynamic placeholders, preview every email, and send — all from a beautiful, modern UI.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## ✨ Features

- **Excel Import** — Upload `.xlsx` files with recipient data (Name, Email, Title, Company)
- **Dynamic Placeholders** — Use `{name}`, `{email}`, `{title}`, `{company}` in subject & body
- **Live Email Preview** — Click any recipient row to see their personalized email in real-time
- **Inline Editing** — Edit recipient data directly in the table before sending
- **Resume Attachment** — Optionally attach a PDF resume to every outgoing email
- **SMTP Presets** — One-click setup for Gmail, Outlook, Yahoo, or custom SMTP servers
- **Connection Testing** — Verify SMTP credentials before sending a single email
- **Email Scheduling** — Schedule email batches to send at a specific future date & time
- **Real-Time Progress** — Live progress bar, stats, and a console-style log during sending
- **Anti-Spam Delay** — Configurable delay between emails to avoid spam detection
- **Search, Sort & Paginate** — Manage hundreds of recipients with built-in data tools
- **Email Validation** — Automatic email format validation with visual indicators
- **Drag & Drop** — Drop files directly onto the upload zones
- **Glassmorphism UI** — Modern, premium dark-themed interface with smooth animations

---

## 🛠 Tech Stack

| Layer      | Technology                                                   |
| ---------- | ------------------------------------------------------------ |
| **Frontend** | React 18, TypeScript, Vite, Vanilla CSS                    |
| **Backend**  | Node.js, Express, TypeScript                               |
| **Email**    | Nodemailer (SMTP with STARTTLS/SSL support)                |
| **File Handling** | Multer (file uploads), SheetJS/xlsx (Excel parsing)   |
| **Dev Tools** | Concurrently, tsx (TypeScript execution)                  |

---

## 📁 Project Structure

```
email-sender/
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.tsx        # Excel & resume upload with drag-and-drop
│   │   │   ├── SmtpConfig.tsx        # SMTP credentials & provider presets
│   │   │   ├── EmailTemplate.tsx     # Email subject/body editor with placeholders
│   │   │   ├── RecipientPreview.tsx  # Data table with search, sort, pagination, inline edit
│   │   │   ├── SendProgress.tsx      # Progress bar, stats, and live log console
│   │   │   └── Stepper.tsx           # Step indicator component
│   │   ├── services/
│   │   │   └── api.ts               # API client for backend communication
│   │   ├── types/
│   │   │   └── index.ts             # TypeScript interfaces
│   │   ├── App.tsx                   # Main application component
│   │   ├── main.tsx                  # Entry point
│   │   └── index.css                # Complete design system & styles
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── server/                     # Express backend API
│   ├── src/
│   │   ├── routes/
│   │   │   └── email.routes.ts      # API endpoints (upload, send, status)
│   │   ├── services/
│   │   │   ├── email.service.ts     # Nodemailer transport & email generation
│   │   │   ├── excel.service.ts     # Excel file parsing logic
│   │   │   └── job.service.ts       # Background job tracking
│   │   ├── types/
│   │   │   └── index.ts             # Shared TypeScript interfaces
│   │   ├── utils/
│   │   │   └── validators.ts        # Email validation utilities
│   │   └── index.ts                 # Express server entry point
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
│
├── .gitignore
├── package.json                # Root workspace scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** — v18 or higher ([Download](https://nodejs.org/))
- **npm** — v9 or higher (comes with Node.js)
- **SMTP Credentials** — Email account with SMTP access (see [SMTP Setup](#-smtp-setup))

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/<your-username>/email-sender.git
   cd email-sender
   ```

2. **Install all dependencies** (root + server + client)

   ```bash
   npm run install:all
   ```

3. **Configure environment variables** (optional — you can also set these in the web UI)

   ```bash
   cp server/.env.example server/.env
   ```

   Edit `server/.env` with your SMTP credentials:

   ```env
   SMTP_EMAIL=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   PORT=3001
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   This starts both the backend (port `3001`) and frontend (port `5173`) concurrently.

5. **Open the app**

   Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📋 Excel File Format

Your `.xlsx` file should have the following columns (header names are **case-insensitive**):

| Column      | Required | Description                     |
| ----------- | -------- | ------------------------------- |
| **Name**    | ✅       | Recipient's full name           |
| **Email**   | ✅       | Recipient's email address       |
| **Title**   | ✅       | Recipient's job title           |
| **Company** | Optional | Recipient's company name        |

### Example

| Name         | Email                  | Title          | Company       |
| ------------ | ---------------------- | -------------- | ------------- |
| John Doe     | john@example.com       | HR Manager     | Acme Corp     |
| Jane Smith   | jane@techstartup.io    | CTO            | TechStartup   |
| Bob Johnson  | bob@enterprise.com     | Recruiter      | Enterprise Co |

> **Note:** Rows with missing email addresses are automatically skipped. Rows with invalid email formats are flagged but still included — you can fix them via inline editing before sending.

---

## 📝 Template Placeholders

Use these placeholders in your email subject and body — they'll be replaced with each recipient's data:

| Placeholder   | Replaced With            |
| ------------- | ------------------------ |
| `{name}`      | Recipient's name         |
| `{email}`     | Recipient's email        |
| `{title}`     | Recipient's job title    |
| `{company}`   | Recipient's company name |

### Example Template

**Subject:**
```
Application for {title} position at {company}
```

**Body:**
```
Dear {name},

I am writing to express my interest in the {title} position at {company}.

I have attached my resume for your consideration.

Best regards,
Your Name
```

---

## 🔐 SMTP Setup

The app supports any SMTP provider. Here's how to set up the most common ones:

### Gmail (Recommended)

1. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
2. Sign in and select **"Mail"** as the app
3. Click **"Generate"** to create a 16-character app password
4. Use these settings:
   - **Host:** `smtp.gmail.com`
   - **Port:** `587`
   - **Email:** Your Gmail address
   - **Password:** The 16-character app password (not your Gmail password)

> ⚠️ **Important:** You must have [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification) enabled on your Google account to generate app passwords.

### Outlook / Office 365

- **Host:** `smtp.office365.com`
- **Port:** `587`
- **Email:** Your Outlook/Office 365 address
- **Password:** Your account password (or app password if 2FA is enabled)

### Yahoo Mail

- **Host:** `smtp.mail.yahoo.com`
- **Port:** `587`
- **Email:** Your Yahoo email address
- **Password:** App password from [Yahoo Account Security](https://login.yahoo.com/account/security)

### Custom SMTP

Select the **"Custom"** preset in the UI and enter your SMTP server details manually.

---

## 📡 API Reference

The backend exposes the following REST endpoints:

| Method | Endpoint              | Description                          |
| ------ | --------------------- | ------------------------------------ |
| `POST` | `/api/upload-excel`   | Upload and parse an Excel file       |
| `POST` | `/api/upload-resume`  | Upload a PDF resume for attachment   |
| `POST` | `/api/test-connection`| Test SMTP connection                 |
| `POST` | `/api/send-emails`    | Start sending emails (returns job ID)|
| `GET`  | `/api/status/:jobId`  | Get job progress and results         |
| `GET`  | `/health`             | Health check endpoint                |

---

## 🖥 Available Scripts

Run these from the **project root**:

| Command               | Description                                         |
| --------------------- | --------------------------------------------------- |
| `npm run dev`          | Start both server and client in development mode   |
| `npm run dev:server`   | Start only the backend server                      |
| `npm run dev:client`   | Start only the frontend client                     |
| `npm run install:all`  | Install dependencies for root, server, and client  |

---

## ⚙️ Configuration

### Environment Variables

| Variable        | Default           | Description                         |
| --------------- | ----------------- | ----------------------------------- |
| `SMTP_EMAIL`    | —                 | Your SMTP email address             |
| `SMTP_PASSWORD` | —                 | Your SMTP password or app password  |
| `SMTP_HOST`     | `smtp.gmail.com`  | SMTP server hostname                |
| `SMTP_PORT`     | `587`             | SMTP server port                    |
| `PORT`          | `3001`            | Backend server port                 |

> **Note:** SMTP settings can also be configured through the web UI at runtime. Environment variables are optional and serve as defaults.

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Write TypeScript for both client and server code
- Follow the existing code style and project structure
- Test your changes with both valid and invalid Excel data
- Ensure the UI remains responsive and accessible

---

## 🐛 Known Limitations

- Email sending jobs are stored **in-memory** — they are lost on server restart
- No built-in rate limiting beyond the configurable delay between emails
- Resume attachment sends the **same PDF** to all recipients
- No HTML template editor (body supports plain text with line breaks converted to `<br>`)

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [Nodemailer](https://nodemailer.com/) — Email sending for Node.js
- [SheetJS](https://sheetjs.com/) — Excel file parsing
- [Vite](https://vitejs.dev/) — Lightning-fast frontend tooling
- [React](https://react.dev/) — UI component library

---

<div align="center">

**Built with ❤️ for the open-source community**

⭐ Star this repo if you found it useful!

</div>
]]>
