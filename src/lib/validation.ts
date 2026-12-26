export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const PHONE_REGEX = /^[6-9][0-9]{9}$/;
export const BANK_ACC_REGEX = /^[0-9]{9,18}$/;
export const UDYAM_REGEX = /^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$/;

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function validateVendorRegistration(input: {
  name: string;
  email: string;
  password?: string;
  companyName: string;
  pan: string;
  gstin: string;
  phone?: string;
  accountHolderName?: string;
  bankAccount?: string;
  confirmBankAccount?: string;
  ifsc?: string;
  msmeNumber?: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Enter authorized signatory full name (min 2 chars).';
  }
  if (!input.companyName.trim() || input.companyName.trim().length < 2) {
    errors.companyName = 'Enter registered company / firm name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Enter a valid business email address.';
  }
  if (input.password !== undefined && input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  const pan = input.pan.toUpperCase().trim();
  if (!PAN_REGEX.test(pan)) {
    errors.pan = 'PAN must be 10 characters (5 letters, 4 digits, 1 letter — e.g. AABCM1234D).';
  }

  const gstin = input.gstin.toUpperCase().trim();
  if (!GSTIN_REGEX.test(gstin)) {
    errors.gstin = 'GSTIN must be 15 characters (e.g. 08AABCM1234D1Z5).';
  } else if (PAN_REGEX.test(pan) && gstin.slice(2, 12) !== pan) {
    errors.gstin = 'GSTIN characters 3–12 must match your 10-digit PAN Number.';
  }

  if (input.phone && input.phone.trim()) {
    const cleanPhone = normalizeIndianPhone(input.phone);
    if (!PHONE_REGEX.test(cleanPhone)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
    }
  }

  if (input.msmeNumber && input.msmeNumber.trim()) {
    const udyam = input.msmeNumber.toUpperCase().trim();
    if (!UDYAM_REGEX.test(udyam)) {
      errors.msmeNumber = 'Udyam format: UDYAM-RJ-17-0012345.';
    }
  }

  const acc = (input.bankAccount || '').replace(/\s+/g, '');
  const confirmAcc = (input.confirmBankAccount || '').replace(/\s+/g, '');
  const ifsc = (input.ifsc || '').toUpperCase().trim();
  const holder = (input.accountHolderName || '').trim();

  if (acc || ifsc || holder) {
    if (!holder || holder.length < 2) {
      errors.accountHolderName = 'Enter Bank Account Holder Name (as per bank passbook/cheque).';
    }
    if (!BANK_ACC_REGEX.test(acc)) {
      errors.bankAccount = 'Bank Account Number must be 9 to 18 digits.';
    }
    if (input.confirmBankAccount !== undefined && acc !== confirmAcc) {
      errors.confirmBankAccount = 'Account Number and Confirm Account Number do not match.';
    }
    if (!IFSC_REGEX.test(ifsc)) {
      errors.ifsc = 'IFSC must be 11 characters (e.g. SBIN0001234).';
    }
  }

  return errors;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${TENS[t]} ${ONES[o]}` : TENS[t];
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (!h) return twoDigits(rest);
  return rest ? `${ONES[h]} Hundred ${twoDigits(rest)}` : `${ONES[h]} Hundred`;
}

export function amountToIndianWords(amount: number): string {
  const num = Math.round(Number(amount) || 0);
  if (num <= 0) return 'Rupees Zero Only';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const hundred = num % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (hundred) parts.push(threeDigits(hundred));

  return `Rupees ${parts.join(' ')} Only`;
}
