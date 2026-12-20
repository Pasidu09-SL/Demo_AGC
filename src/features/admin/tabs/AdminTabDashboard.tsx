// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: dashboard
"use client";

import React from "react";
import { AdminLandingPage } from "../admin-shared";
import type { Degree, Student } from "@/types/database";

export interface AdminTabDashboardProps {
  activeConvocationYear: string;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  dashboardStaffCount: number | null;
  dashboardStudentsCount: number | null;
  degrees: Degree[];
  isStaffRegOpen: boolean;
  isStudentRegOpen: boolean;
  registryStudents: any;
  setActiveTab: React.Dispatch<React.SetStateAction<| "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff">>;
  setIsCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsDevCreditsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setStaffSubTab: React.Dispatch<React.SetStateAction<'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating'>>;
  staffList: any;
  staffUser: any;
  statsStaffList: any;
  students: Student[];
}

export function AdminTabDashboard({
  activeConvocationYear,
  activeTab,
  dashboardStaffCount,
  dashboardStudentsCount,
  degrees,
  isStaffRegOpen,
  isStudentRegOpen,
  registryStudents,
  setActiveTab,
  setIsCommandPaletteOpen,
  setIsDevCreditsOpen,
  setStaffSubTab,
  staffList,
  staffUser,
  statsStaffList,
  students,
}: AdminTabDashboardProps) {
  return (
    <>
      <AdminLandingPage staffUser={staffUser} degreesCount={degrees.length} activeConvocationYear={activeConvocationYear} totalStudentsCount={dashboardStudentsCount !== null ? dashboardStudentsCount : (students.length || registryStudents.length || 0)} totalStaffCount={dashboardStaffCount !== null ? dashboardStaffCount : (staffList.length || statsStaffList.length || 0)} isStudentRegOpen={isStudentRegOpen} isStaffRegOpen={isStaffRegOpen} onNavigateTab={(tab: any, subTab: any) => {
              setActiveTab(tab as any);
              if (subTab) {
                  setStaffSubTab(subTab as any);
              }
          }} onOpenDevCredits={() => setIsDevCreditsOpen(true)} onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}/>
    </>
  );
}
