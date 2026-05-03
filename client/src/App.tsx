import { useState, useEffect, useCallback } from 'react';
import './index.css';
import Stepper from './components/Stepper';
import FileUpload from './components/FileUpload';
import SmtpConfigComponent from './components/SmtpConfig';
import EmailTemplate from './components/EmailTemplate';
import RecipientPreview from './components/RecipientPreview';
import SendProgress from './components/SendProgress';
import { Recipient, EmailTemplate as EmailTemplateType, SmtpConfig, Job } from './types';
import { sendEmails, getJobStatus } from './services/api';

const STEPS = ['Upload', 'Configure', 'Preview', 'Send'];

function App() {
  const [step, setStep] = useState(0);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [resumePath, setResumePath] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [smtpConfig, setSmtpConfig] = useState<SmtpConfig>({
    host: 'smtp.gmail.com',
    port: 587,
    email: '',
    password: '',
  });
  const [template, setTemplate] = useState<EmailTemplateType>({
    subject: '',
    body: '',
  });
  const [delay, setDelay] = useState(5000);
  const [job, setJob] = useState<Job | null>(null);
  const [jobId, setJobId] = useState('');
  const [sendError, setSendError] = useState('');

  // Poll job status while sending
  const pollJob = useCallback(async () => {
    if (!jobId) return;
    try {
      const result = await getJobStatus(jobId);
      if (result.success && result.job) {
        setJob(result.job);
        if (result.job.status === 'completed') {
          setJobId(''); // Stop polling
        }
      }
    } catch {
      // Silently retry
    }
  }, [jobId]);

  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(pollJob, 1500);
    return () => clearInterval(interval);
  }, [jobId, pollJob]);

  const handleSend = async (scheduledTime: string | null = null) => {
    setStep(3);
    setSendError('');
    setJob(null);

    try {
      const result = await sendEmails({
        recipients,
        template,
        smtpConfig,
        delay,
        resumePath: resumePath || undefined,
        scheduledTime: scheduledTime || undefined,
      });

      if (result.success && result.jobId) {
        setJobId(result.jobId);
      } else {
        setSendError(result.message || 'Failed to start sending');
      }
    } catch {
      setSendError('Failed to connect to server');
    }
  };

  const handleReset = () => {
    setStep(0);
    setRecipients([]);
    setResumePath('');
    setResumeName('');
    setTemplate({ subject: '', body: '' });
    setJob(null);
    setJobId('');
    setSendError('');
  };

  return (
    <>
      {/* Background orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      <div className="app-container">
        <header className="app-header">
          <h1>Email Sender</h1>
          <p>Send personalized emails at scale with style</p>
        </header>

        <Stepper currentStep={step} steps={STEPS} />

        {/* Step 0: File Upload */}
        {step === 0 && (
          <FileUpload
            onRecipientsLoaded={(r, _errors) => setRecipients(r)}
            onResumeUploaded={(path, name) => { setResumePath(path); setResumeName(name); }}
            onNext={() => setStep(1)}
          />
        )}

        {/* Step 1: SMTP + Template Config */}
        {step === 1 && (
          <div className="glass-card">
            <SmtpConfigComponent config={smtpConfig} onChange={setSmtpConfig} />

            <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '32px 0' }} />

            <EmailTemplate
              template={template}
              onChange={setTemplate}
              delay={delay}
              onDelayChange={setDelay}
              sampleRecipient={recipients[0] || null}
              onBack={() => setStep(0)}
              onNext={() => setStep(2)}
            />
          </div>
        )}

        {/* Step 2: Recipient Preview */}
        {step === 2 && (
          <RecipientPreview
            recipients={recipients}
            template={template}
            onRecipientsChange={setRecipients}
            onBack={() => setStep(1)}
            onSend={handleSend}
          />
        )}

        {/* Step 3: Sending Progress */}
        {step === 3 && (
          <>
            {sendError && (
              <div className="alert alert-error" style={{ marginBottom: '16px' }}>
                ❌ {sendError}
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setStep(2)}
                  style={{ marginLeft: 'auto' }}
                >
                  Go Back
                </button>
              </div>
            )}
            <SendProgress job={job} onReset={handleReset} />
          </>
        )}

        {/* Footer info */}
        {resumeName && step < 3 && (
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <span className="badge badge-info">📎 Resume attached: {resumeName}</span>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
