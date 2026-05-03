import * as XLSX from 'xlsx';
import { Recipient } from '../types';
import { isValidEmail } from '../utils/validators';

/**
 * Parse an Excel (.xlsx) file and extract recipient data.
 * Expects columns: Name, Email, Title, Company (case-insensitive)
 */
export function parseExcelFile(filePath: string): {
  recipients: Recipient[];
  errors: string[];
} {
  // Read the workbook from file
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error('Excel file contains no sheets');
  }

  const sheet = workbook.Sheets[sheetName];
  const rawData = XLSX.utils.sheet_to_json<Record<string, any>>(sheet);

  if (rawData.length === 0) {
    throw new Error('Excel file is empty — no data rows found');
  }

  const recipients: Recipient[] = [];
  const errors: string[] = [];

  // Process each row, normalizing column names to lowercase
  rawData.forEach((row, index) => {
    const normalizedRow: Record<string, any> = {};
    Object.keys(row).forEach((key) => {
      normalizedRow[key.toLowerCase().trim()] = row[key];
    });

    const name = normalizedRow['name'];
    const email = normalizedRow['email'];
    const title = normalizedRow['title'];
    const company = normalizedRow['company'];
    const rowNum = index + 2; // +2 because row 1 is headers, data starts at row 2

    // Check for missing required fields
    if (!name && !email && !title) {
      errors.push(`Row ${rowNum}: All fields are empty — skipping`);
      return;
    }

    if (!name) {
      errors.push(`Row ${rowNum}: Missing "Name" field`);
    }
    if (!email) {
      errors.push(`Row ${rowNum}: Missing "Email" field`);
      return; // Can't send email without an address
    }
    if (!title) {
      errors.push(`Row ${rowNum}: Missing "Title" field`);
    }

    const emailStr = String(email).trim();

    if (!isValidEmail(emailStr)) {
      errors.push(`Row ${rowNum}: Invalid email format "${emailStr}"`);
    }

    // Include the recipient even with warnings — validation happens again before sending
    recipients.push({
      name: name ? String(name).trim() : 'Unknown',
      email: emailStr,
      title: title ? String(title).trim() : 'Unknown',
      company: company ? String(company).trim() : 'Unknown',
    });
  });

  console.log(`📊 Parsed ${recipients.length} recipients from Excel (${errors.length} warnings)`);

  return { recipients, errors };
}
