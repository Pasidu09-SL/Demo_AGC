// Database row types, derived exactly from src/db/migrations.sql.
// Keep in sync with the schema; columns are listed in DDL order.

export type VerificationStatus =
  | 'Pending Verification'
  | 'Approved'
  | 'Name Correction Requested';

export type LogSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export type StaffRole = 'Administrator' | 'Staff';

export type StaffStatus = 'Active' | 'Disabled';

export type DegreeType = 'Internal' | 'External';

/** public.degrees */
export interface Degree {
  id: string;
  code: string;
  faculty: string;
  degree_no: number;
  name_en: string;
  name_si: string;
  name_ta: string;
  type: DegreeType;
  import_order: number | null;
  session_number: number | null;
  convocation_year: string | null;
  created_at: string | null;
  updated_at: string | null;
  allocated_order: number | null;
  start_date: string | null;
  duration: string | null;
}

// attending_convocation is a VARCHAR in the DB; the app historically stored
// boolean-ish strings ('true'/'false') and also 'postponed'. Runtime code still
// tolerates real booleans (see page.tsx), hence `boolean` in the union.
export type AttendingStatus = 'true' | 'false' | 'postponed' | 'attending' | 'in_absentia' | 'not_attending' | '' | boolean;

/** public.students */
export interface Student {
  id: string;
  index_no: string | null;
  nic_no: string;
  registration_no: string;
  email: string;
  name_with_initials: string;
  full_name: string;
  faculty: string;
  degree_id: string | null;
  address: string;
  contact_no: string;
  gpa: string | null;
  class: string;
  attending_convocation: AttendingStatus | null;
  postponed_from_year: string | null;
  target_convocation_year: string | null;
  attendance_confirmed: boolean | null;
  profile_photo_path: string | null;
  payment_slip_path: string | null;
  name_correction_request: string | null;
  name_correction_proof_path: string | null;
  confirmed_at: string | null;
  verification_status: VerificationStatus | null;
  is_manually_approved: boolean | null;
  email_sent: boolean | null;
  magic_token: string | null;
  convocation_year: string | null;
  session_number: number | null;
  seat_number: number | null;
  certificate_number: string | null;
  confirmation_email_sent: boolean | null;
  import_order: number | null;
  timeline_bypass: boolean | null;
  is_late_addition: boolean | null;
  effective_date: string | null;
  graduation_date: string | null;
  created_at: string | null;
  updated_at: string | null;
  verification_document_path: string | null;
}

/** Student with joined degree fields (as returned by admin review/list queries) */
export interface StudentWithDegree extends Student {
  degree_code: string;
  degree_name_en: string;
  degree_type: string;
  degree_faculty: string;
  degree_number: number;
  degree_no: number;
  degree_duration: string | null;
  degree_class?: string;
}

/** public.staff */
export interface Staff {
  id: string;
  username: string;
  email: string | null;
  password_hash: string;
  name: string;
  role: StaffRole | string | null;
  created_at: string | null;
  status: StaffStatus | null;
}

/** public.faculties */
export interface Faculty {
  id: string;
  name: string;
  created_at: string | null;
}

/** public.convocation_sessions */
export interface ConvocationSession {
  id: number;
  session_number: number;
  session_name: string | null;
  session_date: string | null;
  session_time: string | null;
  faculty_1: string | null;
  faculty_2: string | null;
  convocation_year: string | null;
  created_at: string | null;
  allocation_group: string | null;
  faculty_order: Record<string, unknown> | null;
  pass_date: string | null;
  pass_time: string | null;
}

/** public.registration_windows */
export interface RegistrationWindow {
  id: number;
  open_date: string;
  close_date: string;
  is_manually_closed: boolean | null;
  convocation_year: string | null;
  is_active: boolean | null;
  created_at: string | null;
}

/** public.staff_registration_windows */
export interface StaffRegistrationWindow {
  id: number;
  open_date: string;
  close_date: string;
  is_manually_closed: boolean | null;
  convocation_year: string | null;
  is_active: boolean | null;
  created_at: string | null;
}

/** public.audit_logs */
export interface AuditLog {
  id: string;
  admin_id: string;
  student_id: string | null;
  event_type: string | null;
  severity: LogSeverity | null;
  action_taken: string;
  metadata: Record<string, unknown> | null;
  timestamp: string | null;
}

/** public.otp_codes */
export interface OtpCode {
  email: string;
  code: string;
  expires_at: string;
  created_at: string | null;
}

/** public.email_templates */
export interface EmailTemplate {
  template_key: string;
  subject: string;
  body: string;
  updated_at: string | null;
}

/** public.certificate_layouts */
export interface CertificateLayout {
  convocation_year: string;
  layout_data: Record<string, unknown>;
  created_at: string | null;
  updated_at: string | null;
}

/** public.academic_staff (members receiving cloaks/seating, not login accounts) */
export interface AcademicStaff {
  id: string;
  upf_no: string;
  nic_no: string;
  name: string;
  email: string;
  designation: string;
  appointment_date: string;
  faculty: string;
  contact_no: string;
  convocation_year: string | null;
  attending_convocation: AttendingStatus | null;
  preferred_sessions: number[] | null;
  eligible_cloak: string | null;
  requested_designation: string | null;
  requested_appointment_date: string | null;
  proof_document_path: string | null;
  change_request_status: string | null;
  change_request_rejection_reason: string | null;
  session_number: number | null;
  seat_number: number | null;
  magic_token: string | null;
  email_sent: boolean | null;
  confirmation_email_sent: boolean | null;
  response_submitted: boolean | null;
  submitted_at: string | null;
  is_locked: boolean | null;
  procession: string | null;
  staff_category: string | null;
  seating_location: string | null;
  excluded_sessions: number[] | null;
  session_seating: Record<string, unknown> | null;
  created_at: string | null;
  updated_at: string | null;
}

/** public.system_settings */
export interface SystemSetting {
  key: string;
  value: unknown;
  updated_at: string | null;
}
