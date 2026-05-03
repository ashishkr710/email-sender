import { Recipient } from '../types';

/**
 * Validate an email address using RFC-compliant regex
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email);
}

/**
 * Validate an array of recipients, separating valid from invalid
 */
export function validateRecipients(recipients: Recipient[]): {
  valid: Recipient[];
  invalid: { recipient: Recipient; reason: string }[];
} {
  const valid: Recipient[] = [];
  const invalid: { recipient: Recipient; reason: string }[] = [];

  for (const recipient of recipients) {
    if (!recipient.email || !recipient.email.trim()) {
      invalid.push({ recipient, reason: 'Email address is empty' });
    } else if (!isValidEmail(recipient.email.trim())) {
      invalid.push({ recipient, reason: `Invalid email format: "${recipient.email}"` });
    } else if (!recipient.name || !recipient.name.trim()) {
      invalid.push({ recipient, reason: 'Name is empty' });
    } else if (!recipient.title || !recipient.title.trim()) {
      invalid.push({ recipient, reason: 'Title is empty' });
    } else {
      valid.push(recipient);
    }
  }

  return { valid, invalid };
}
