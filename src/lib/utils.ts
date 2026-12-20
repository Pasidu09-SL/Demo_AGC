import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toTitleCaseName(str: string | null | undefined): string {
  if (!str || typeof str !== 'string') return str || '';
  return str.replace(/\b[a-zA-Z\u00C0-\u024F]+/g, (word) => {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}

export const ALL_STAFF_DESIGNATIONS = [
  'Vice Chancellor',
  'Deputy Vice Chancellor',
  'Dean',
  'Senior Professor',
  'Professor',
  'Associate Professor',
  'Senior Lecturer Grade I',
  'Senior Lecturer Grade II',
  'Lecturer',
  'Lecturer (Unconfirmed)',
  'Assistant Lecturer',
  'Registrar',
  'Librarian',
  'Bursar',
  'Head of Department',
  'Member of Senate',
  'Senior Assistant Registrar',
  'Assistant Registrar',
  'Senior Assistant Bursar',
  'Assistant Bursar',
  'Senior Assistant Librarian',
  'Assistant Librarian',
  'Director',
  'Chief Medical Officer',
  'System Analyst',
  'Programmer / Software Engineer',
  'Instructor',
  'Technical Officer',
  'Scientific Officer',
  'Academic Support Staff',
  'Administrative Officer',
  'Warden / Sub Warden',
  'Executive Member',
];

export function formatDateDDMMYYYY(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return '-';
  if (typeof dateInput === 'string') {
    const clean = dateInput.trim();
    if (!clean || clean === '-') return '-';
    // Match YYYY-MM-DD or YYYY/MM/DD (with optional timestamp)
    const isoMatch = clean.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
    if (isoMatch) {
      const [, y, m, d] = isoMatch;
      return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }
    // Match DD/MM/YYYY
    const ddmmyyyyMatch = clean.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (ddmmyyyyMatch) {
      const [, d, m, y] = ddmmyyyyMatch;
      return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }
  }
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateTimeDDMMYYYY(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year}, ${hours}:${mins}`;
}


