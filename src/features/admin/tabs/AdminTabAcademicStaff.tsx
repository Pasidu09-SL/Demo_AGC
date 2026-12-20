// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: academic_staff
"use client";

import React from "react";
import { AcademicStaffAdminManager } from "../admin-shared";

export interface AdminTabAcademicStaffProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  loadFaculties: any;
  setStaffSubTab: React.Dispatch<React.SetStateAction<'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating'>>;
  showConfirm: any;
  staffSubTab: 'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating';
  triggerAlert: any;
}

export function AdminTabAcademicStaff({
  FACULTIES,
  activeTab,
  loadFaculties,
  setStaffSubTab,
  showConfirm,
  staffSubTab,
  triggerAlert,
}: AdminTabAcademicStaffProps) {
  return (
    <>
      <AcademicStaffAdminManager faculties={FACULTIES} onFacultiesReload={loadFaculties} activeSubTab={staffSubTab} onSubTabChange={setStaffSubTab} onAlert={triggerAlert} onConfirm={showConfirm}/>
    </>
  );
}
