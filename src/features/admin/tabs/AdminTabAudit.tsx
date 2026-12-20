// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: audit
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Download } from "lucide-react";
import { Edit } from "lucide-react";
import { FileText } from "lucide-react";
import { InfiniteScrollSentinel } from "../admin-shared";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCw } from "lucide-react";
import { Search } from "lucide-react";
import { ShieldAlert } from "lucide-react";
import { X } from "lucide-react";
import type { Degree } from "@/types/database";

export interface AdminTabAuditProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  auditApprovedCount: any;
  auditSearch: string;
  auditSubmittedCount: any;
  bulkSlipDegreeId: string;
  bulkSlipFaculty: string;
  bulkSlipScope: string;
  degrees: Degree[];
  filterAttending: string;
  filterDegreeId: string;
  filterFaculty: string;
  filterResponseStatus: string;
  filterStatus: string;
  filteredAuditStudents: any;
  handleApproveStudent: any;
  handleDownloadSlipsZip: any;
  handleOverrideAttendance: any;
  handleRejectStudent: any;
  handleRevokeStudent: any;
  handleSaveSpelling: any;
  isAuditSpinning: boolean;
  isEditingSpelling: boolean;
  loadStudents: any;
  loading: boolean;
  rejectReason: string;
  selectedStudent: any;
  setAuditSearch: React.Dispatch<React.SetStateAction<string>>;
  setBulkSlipDegreeId: React.Dispatch<React.SetStateAction<string>>;
  setBulkSlipFaculty: React.Dispatch<React.SetStateAction<string>>;
  setBulkSlipScope: React.Dispatch<React.SetStateAction<string>>;
  setFilterAttending: React.Dispatch<React.SetStateAction<string>>;
  setFilterDegreeId: React.Dispatch<React.SetStateAction<string>>;
  setFilterFaculty: React.Dispatch<React.SetStateAction<string>>;
  setFilterResponseStatus: React.Dispatch<React.SetStateAction<string>>;
  setFilterStatus: React.Dispatch<React.SetStateAction<string>>;
  setIsAuditSpinning: React.Dispatch<React.SetStateAction<boolean>>;
  setIsEditingSpelling: React.Dispatch<React.SetStateAction<boolean>>;
  setPreviewUrl: React.Dispatch<React.SetStateAction<string | null>>;
  setRejectReason: React.Dispatch<React.SetStateAction<string>>;
  setSelectedStudent: any;
  setShowRejectDialog: React.Dispatch<React.SetStateAction<boolean>>;
  setSpellingInputValue: React.Dispatch<React.SetStateAction<string>>;
  setVisibleCount: React.Dispatch<React.SetStateAction<number>>;
  showConfirm: any;
  showRejectDialog: boolean;
  spellingInputValue: string;
  staffUser: any;
  visibleCount: number;
}

export function AdminTabAudit({
  FACULTIES,
  activeTab,
  auditApprovedCount,
  auditSearch,
  auditSubmittedCount,
  bulkSlipDegreeId,
  bulkSlipFaculty,
  bulkSlipScope,
  degrees,
  filterAttending,
  filterDegreeId,
  filterFaculty,
  filterResponseStatus,
  filterStatus,
  filteredAuditStudents,
  handleApproveStudent,
  handleDownloadSlipsZip,
  handleOverrideAttendance,
  handleRejectStudent,
  handleRevokeStudent,
  handleSaveSpelling,
  isAuditSpinning,
  isEditingSpelling,
  loadStudents,
  loading,
  rejectReason,
  selectedStudent,
  setAuditSearch,
  setBulkSlipDegreeId,
  setBulkSlipFaculty,
  setBulkSlipScope,
  setFilterAttending,
  setFilterDegreeId,
  setFilterFaculty,
  setFilterResponseStatus,
  setFilterStatus,
  setIsAuditSpinning,
  setIsEditingSpelling,
  setPreviewUrl,
  setRejectReason,
  setSelectedStudent,
  setShowRejectDialog,
  setSpellingInputValue,
  setVisibleCount,
  showConfirm,
  showRejectDialog,
  spellingInputValue,
  staffUser,
  visibleCount,
}: AdminTabAuditProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Bulk Payment Slips Downloader Card */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm p-5 animate-in fade-in duration-200">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Download className="h-4.5 w-4.5 text-blue-600 dark:text-blue-500"/>
                            <span>Bulk Payment Slips Downloader</span>
                            <InfoTooltip content="Downloads student uploaded bank payment slips/receipts compiled into a ZIP archive, renamed automatically by registration numbers."/>
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Download all uploaded payment slips as a ZIP archive,
                            renamed by Candidate Registration Numbers.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          {/* Scope select */}
                          <div className="flex flex-col gap-1">
                            <span className="text-[9px] uppercase font-bold text-slate-500">
                              Scope
                            </span>
                            <select value={bulkSlipScope} onChange={(e: any) => {
              setBulkSlipScope(e.target.value);
              setBulkSlipFaculty("");
              setBulkSlipDegreeId("");
          }} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-300 px-3 py-1.5 rounded-xl h-9 min-w-[130px] font-bold focus:outline-none">
                              <option value="system">Entire System</option>
                              <option value="faculty">By Faculty</option>
                              <option value="degree">By Degree</option>
                            </select>
                          </div>
      
                          {/* Faculty Select (shown for faculty or degree scope) */}
                          {(bulkSlipScope === "faculty" ||
              bulkSlipScope === "degree") && (<div className="flex flex-col gap-1">
                                <span className="text-[9px] uppercase font-bold text-slate-500">
                                  Faculty
                                </span>
                                <select value={bulkSlipFaculty} onChange={(e: any) => {
                  setBulkSlipFaculty(e.target.value);
                  setBulkSlipDegreeId("");
              }} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-350 px-3 py-1.5 rounded-xl h-9 min-w-[150px] font-bold focus:outline-none">
                                  <option value="">Select Faculty...</option>
                                  {FACULTIES.map((fac: any) => (<option key={fac} value={fac}>
                                      {fac}
                                    </option>))}
                                </select>
                              </div>)}
      
                          {/* Degree Select (shown for degree scope) */}
                          {bulkSlipScope === "degree" && (<div className="flex flex-col gap-1">
                              <span className="text-[9px] uppercase font-bold text-slate-500">
                                Degree
                              </span>
                              <select value={bulkSlipDegreeId} onChange={(e: any) => setBulkSlipDegreeId(e.target.value)} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-850 dark:text-slate-350 px-3 py-1.5 rounded-xl h-9 min-w-[200px] font-bold focus:outline-none">
                                <option value="">Select Degree...</option>
                                {degrees
                  .filter((d: any) => !bulkSlipFaculty ||
                  d.faculty === bulkSlipFaculty)
                  .map((d: any) => (<option key={d.id} value={d.id}>
                                      {d.code} - {d.name_en}
                                    </option>))}
                              </select>
                            </div>)}
      
                          <Button onClick={handleDownloadSlipsZip} disabled={loading ||
              (bulkSlipScope === "faculty" && !bulkSlipFaculty) ||
              (bulkSlipScope === "degree" && !bulkSlipDegreeId)} className="bg-blue-600 hover:bg-blue-750 text-white font-bold h-9 text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5 mt-4">
                            <Download className="h-4 w-4"/>
                            Download ZIP
                          </Button>
                        </div>
                      </div>
                    </Card>
      
                    {/* Audit grid filters */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900 mb-6 text-left">
                      <div className="space-y-1">
                        <Label htmlFor="auditSearch" className="text-[9px] uppercase font-bold text-slate-500">
                          Keyword Search
                        </Label>
                        <div className="relative">
                          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-450 pointer-events-none"/>
                          <Input id="auditSearch" type="text" placeholder="Name, Reg No..." value={auditSearch} onChange={(e: any) => setAuditSearch(e.target.value)} className="pl-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-600"/>
                        </div>
                      </div>
      
                      <div className="space-y-1">
                        <Label htmlFor="auditFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                          Faculty
                        </Label>
                        <select id="auditFaculty" value={filterFaculty} onChange={(e: any) => {
              setFilterFaculty(e.target.value);
              setFilterDegreeId("");
          }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                          <option value="">All Faculties</option>
                          {FACULTIES.map((f: any) => (<option key={f} value={f}>
                              {f}
                            </option>))}
                        </select>
                      </div>
      
                      <div className="space-y-1">
                        <Label htmlFor="auditDegree" className="text-[9px] uppercase font-bold text-slate-500">
                          Degree
                        </Label>
                        <select id="auditDegree" value={filterDegreeId} onChange={(e: any) => setFilterDegreeId(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                          <option value="">All Degrees</option>
                          {degrees
              .filter((d: any) => !filterFaculty || d.faculty === filterFaculty)
              .map((d: any) => (<option key={d.id} value={d.id}>
                                {d.name_en}
                              </option>))}
                        </select>
                      </div>
      
                      <div className="space-y-1">
                        <Label htmlFor="auditStatus" className="text-[9px] uppercase font-bold text-slate-500">
                          Verification Status
                        </Label>
                        <select id="auditStatus" value={filterStatus} onChange={(e: any) => setFilterStatus(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                          <option value="">All Statuses</option>
                          <option value="Pending Verification">
                            Pending Approval
                          </option>
                          <option value="Approved">Approved</option>
                          <option value="Name Correction Requested">
                            Name Correction Requested
                          </option>
                        </select>
                      </div>
      
                      <div className="space-y-1">
                        <Label htmlFor="auditAttending" className="text-[9px] uppercase font-bold text-slate-500">
                          Attendance
                        </Label>
                        <select id="auditAttending" value={filterAttending} onChange={(e: any) => setFilterAttending(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                          <option value="">All Attendance</option>
                          <option value="pending">Not Yet Decided</option>
                          <option value="true">Attending Convocation</option>
                          <option value="false">Not Attending (In Absentia)</option>
                          <option value="postponed">Postponed Convocation</option>
                        </select>
                      </div>
      
                      <div className="space-y-1">
                        <Label htmlFor="auditResponse" className="text-[9px] uppercase font-bold text-slate-500">
                          Candidate Type
                        </Label>
                        <select id="auditResponse" value={filterResponseStatus} onChange={(e: any) => setFilterResponseStatus(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                          <option value="all">All Candidates</option>
                          <option value="pending">Pending Responses</option>
                          <option value="submitted">Responses Submitted</option>
                        </select>
                      </div>
                    </div>
      
                    {/* Reset audit filters button */}
                    {(filterFaculty !== "" ||
              filterDegreeId !== "" ||
              filterStatus !== "" ||
              filterAttending !== "" ||
              filterResponseStatus !== "all" ||
              auditSearch !== "") && (<div className="flex justify-end mb-6">
                          <Button onClick={() => {
                  setFilterFaculty("");
                  setFilterDegreeId("");
                  setFilterStatus("");
                  setFilterAttending("");
                  setFilterResponseStatus("all");
                  setAuditSearch("");
              }} variant="outline" size="sm" className="text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 h-8 rounded-lg">
                            Clear Filters
                          </Button>
                        </div>)}
      
                    {filteredAuditStudents.length === 0 ? (<Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl py-12 text-center text-slate-500 text-xs shadow-sm">
                        No graduation records match the selected filters.
                      </Card>) : (<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column: Student List Selection */}
                        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl lg:col-span-1 max-h-[600px] overflow-y-auto shadow-sm">
                          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <CardTitle className="text-sm font-bold text-slate-955 dark:text-white tracking-wider flex items-center gap-1.5">
                                  <span>Candidate Registry</span>
                                  <InfoTooltip content="A list of all students who have been emailed to register. Students must complete their registration profile to be eligible for approval."/>
                                </CardTitle>
                                <CardDescription className="text-[10px] text-slate-500 mt-0.5">
                                  List of all students who recieved registration
                                  emails.
                                </CardDescription>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                                    <span>Submitted:</span>
                                    <span className="text-blue-600 dark:text-blue-400 font-extrabold">
                                      {auditSubmittedCount}
                                    </span>
                                    <span className="text-slate-400">/</span>
                                    <span>{filteredAuditStudents.length}</span>
                                  </div>
                                  <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                                    <span>Approved:</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                                      {auditApprovedCount}
                                    </span>
                                    <span className="text-slate-400">/</span>
                                    <span>{filteredAuditStudents.length}</span>
                                  </div>
                                </div>
                              </div>
                              <Button variant="outline" size="icon" onClick={async () => {
                  setIsAuditSpinning(true);
                  await loadStudents(true);
                  setTimeout(() => setIsAuditSpinning(false), 600);
              }} disabled={loading || isAuditSpinning} title="Refresh candidate list" className="h-8 w-8 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-xl shrink-0 transition-all active:scale-90">
                                <RefreshCw className={`h-3.5 w-3.5 ${loading || isAuditSpinning ? 'animate-spin' : ''}`}/>
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="p-2 space-y-1">
                            {filteredAuditStudents.slice(0, visibleCount).map((st: any) => (<div key={st.id} id={`student-item-${st.id}`} onClick={() => setSelectedStudent(st)} className={`py-1.5 px-2.5 rounded-lg cursor-pointer transition text-left flex flex-col gap-0.5 border ${selectedStudent?.id === st.id
                      ? "bg-blue-600/10 border-blue-500 text-slate-900 dark:text-white"
                      : "bg-slate-50/50 dark:bg-slate-950/20 border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-900/40 hover:text-slate-900 dark:hover:text-slate-200"}`}>
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11px] font-extrabold truncate max-w-[140px]" title={st.name_with_initials}>
                                    {st.name_with_initials}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
                                    {(st.attending_convocation === 'postponed' || st.postponed_from_year) && (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-250/20">
                                        {st.postponed_from_year ? `Postponed (${st.postponed_from_year})` : 'Postponed'}
                                      </span>)}
                                    {st.attendance_confirmed && !st.is_manually_approved ? (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-250/20">
                                        Submitted
                                      </span>) : (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-250/20">
                                        Pending Response
                                      </span>)}
                                    {st.verification_status === "Approved" ? (st.is_manually_approved ? (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-250/20">
                                          Manually Approved
                                        </span>) : (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-250/20">
                                          Approved
                                        </span>)) : st.verification_status === "Name Correction Requested" ? (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-250/20">
                                        Corrected
                                      </span>) : (<span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-250/20">
                                        Pending Approval
                                      </span>)}
                                  </div>
                                </div>
                                <div className="text-[9px] text-slate-450 dark:text-slate-500 font-mono -mt-0.5">
                                  {st.registration_no}
                                </div>
                              </div>))}
                          </CardContent>
                          <InfiniteScrollSentinel onLoadMore={() => setVisibleCount((prev: any) => prev + 100)} hasMore={visibleCount < filteredAuditStudents.length} currentCount={visibleCount} totalCount={filteredAuditStudents.length}/>
                        </Card>
      
                        {/* Right Column: Split Screen Comparison View */}
                        {selectedStudent && (<Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl lg:col-span-2 shadow-sm">
                            <CardHeader className="border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between pb-4">
                              <div>
                                <CardTitle className="text-sm font-bold text-slate-950 dark:text-white tracking-wider flex items-center gap-1.5">
                                  <span>Split-Screen Audit Console</span>
                                  <InfoTooltip content="Audit the student's submission against original system data, and approve or reject name corrections/documents."/>
                                </CardTitle>
                                <CardDescription className="text-[10px] text-slate-500 mt-0.5">
                                  Compare faculty data against student submitted
                                  corrections.
                                </CardDescription>
                              </div>
                              <div className="flex items-center gap-2">
                                {selectedStudent.verification_status ===
                      "Approved" ? (<Button onClick={handleRevokeStudent} disabled={loading} className="bg-red-600 hover:bg-red-900 text-white font-bold h-8 text-[10px] px-3.5 rounded-lg flex items-center gap-1 shadow disabled:opacity-50">
                                    <RefreshCw className="h-3.5 w-3.5"/>
                                    Revoke Approval
                                  </Button>) : (<>
                                    <Button onClick={handleApproveStudent} disabled={loading ||
                          (!selectedStudent.attendance_confirmed &&
                              staffUser?.role !== "Administrator")} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-8 text-[10px] px-3.5 rounded-lg flex items-center gap-1 disabled:opacity-50" title={!selectedStudent.attendance_confirmed
                          ? staffUser?.role === "Administrator"
                              ? "Manually approve student who has not submitted registration details."
                              : "Cannot approve student who has not filled and submitted their profile details."
                          : ""}>
                                      <Check className="h-3.5 w-3.5"/>
                                      Approve
                                    </Button>
                                    <Button onClick={() => setShowRejectDialog(true)} disabled={loading ||
                          !selectedStudent.attendance_confirmed} className="bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-red-600 dark:text-red-400 border border-slate-200 dark:border-slate-855 font-bold h-8 text-[10px] px-3.5 rounded-lg flex items-center gap-1 disabled:opacity-50">
                                      <X className="h-3.5 w-3.5"/>
                                      Reject & Unlock
                                    </Button>
                                  </>)}
                              </div>
                            </CardHeader>
      
                            <CardContent className="p-4">
                              {!selectedStudent.attendance_confirmed && (<div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-750 dark:text-amber-400 rounded-xl text-[11px] font-bold flex items-center gap-2">
                                  <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-455"/>
                                  This candidate has not filled or submitted their
                                  registration details yet. {staffUser?.role === "Administrator" ? "You can manually approve them as an Administrator." : "Approval is disabled."}
                                </div>)}
                              <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-900">
                                {/* LEFT: Faculty Registry */}
                                <div className="pr-4 space-y-4">
                                  <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                    Original Faculty Import
                                  </h4>
      
                                  <div className="space-y-1">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      FULL NAME
                                    </span>
                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-300 block">
                                      {selectedStudent.full_name}
                                    </span>
                                  </div>
      
                                  <div className="space-y-1">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      DEGREE
                                    </span>
                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-300 block">
                                      {selectedStudent.degree_name_en || "N/A"}
                                    </span>
                                  </div>
      
                                  <div className="space-y-1">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      FGPA
                                    </span>
                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-300 block">
                                      {selectedStudent.gpa !== null &&
                      selectedStudent.gpa !== undefined
                      ? selectedStudent.gpa
                      : "-"}
                                    </span>
                                  </div>
      
                                  <div className="space-y-1">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      DEGREE CLASSIFICATION
                                    </span>
                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-300 block">
                                      {selectedStudent.class}
                                    </span>
                                  </div>
                                </div>
      
                                {/* RIGHT: Student Submission */}
                                <div className="pl-4 space-y-4">
                                  <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                    Student Submission
                                  </h4>
      
                                  <div className="space-y-1 text-left">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      CONVOCATION ATTENDANCE (OVERRIDE)
                                    </span>
                                    <select value={selectedStudent.attending_convocation === "postponed" || selectedStudent.postponed_from_year
                      ? "postponed"
                      : selectedStudent.attending_convocation === true || selectedStudent.attending_convocation === "true" || selectedStudent.attending_convocation === "attending"
                          ? "true"
                          : selectedStudent.attending_convocation === false || selectedStudent.attending_convocation === "false" || selectedStudent.attending_convocation === "in_absentia"
                              ? "false"
                              : ""} onChange={(e: any) => {
                      const val = e.target.value;
                      const label = val === "postponed" ? "Postponed Convocation Year" : val === "true" ? "Attending Convocation Day" : val === "false" ? "Not Attending (In Absentia)" : "Not Yet Decided (Pending Response)";
                      showConfirm("Override Convocation Preference", `Are you sure you want to change the convocation preference of this student to "${label}"? This will save the value instantly to the database.`, async () => {
                          await handleOverrideAttendance(selectedStudent.id, val);
                      });
                  }} className={`text-xs font-bold px-2 py-1 rounded border focus:outline-none h-8 font-sans cursor-pointer ${selectedStudent.attending_convocation === "postponed" || selectedStudent.postponed_from_year
                      ? "bg-purple-500/10 border-purple-200 dark:border-purple-500/20 text-purple-655 dark:text-purple-450"
                      : selectedStudent.attending_convocation === true || selectedStudent.attending_convocation === "true" || selectedStudent.attending_convocation === "attending"
                          ? "bg-blue-500/10 border-blue-200 dark:border-blue-500/20 text-blue-655 dark:text-blue-450"
                          : selectedStudent.attending_convocation === false || selectedStudent.attending_convocation === "false" || selectedStudent.attending_convocation === "in_absentia"
                              ? "bg-slate-500/10 border border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-450"
                              : "bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-655 dark:text-amber-450"}`} disabled={loading || selectedStudent.verification_status === "Approved"}>
                                      <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Not Yet Decided</option>
                                      <option value="true" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Attending Convocation Day</option>
                                      <option value="false" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Not Attending (In Absentia)</option>
                                      <option value="postponed" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Postponed Convocation Year</option>
                                    </select>
                                  </div>
      
                                  <div className="space-y-1">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold flex items-center gap-1.5">
                                      SPELLING CORRECTION REQUEST
                                      {selectedStudent.name_correction_request && staffUser?.role === "Administrator" && !isEditingSpelling && (<button onClick={() => {
                          setSpellingInputValue(selectedStudent.name_correction_request || "");
                          setIsEditingSpelling(true);
                      }} className="text-slate-450 hover:text-blue-500 transition-colors p-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800" title="Edit spelling correction request">
                                          <Edit className="h-3.5 w-3.5"/>
                                        </button>)}
                                    </span>
                                    {isEditingSpelling && staffUser?.role === "Administrator" ? (<div className="space-y-1">
                                        <div className="flex gap-1.5 items-center">
                                          <input key={selectedStudent.id} type="text" value={spellingInputValue} onChange={(e: any) => setSpellingInputValue(e.target.value)} placeholder="Enter override spelling..." onKeyDown={(e: any) => {
                          if (e.key === "Enter") {
                              handleSaveSpelling();
                          }
                      }} className="text-xs font-bold px-2 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 w-full h-8 font-sans" autoFocus/>
                                          <button onClick={handleSaveSpelling} className="p-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors" title="Save spelling correction">
                                            <Check className="h-4 w-4"/>
                                          </button>
                                          <button onClick={() => setIsEditingSpelling(false)} className="p-1.5 text-slate-450 hover:text-red-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors" title="Cancel">
                                            <X className="h-4 w-4"/>
                                          </button>
                                        </div>
                                        <span className="text-[8px] text-slate-400 block font-normal">Press Enter or click checkmark to save. Leave blank to clear request.</span>
                                      </div>) : selectedStudent.name_correction_request ? (<span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 px-2 py-0.5 rounded block">
                                        {selectedStudent.name_correction_request}
                                      </span>) : (<span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block italic">
                                        No correction requested
                                      </span>)}
                                  </div>
      
                                  <div className="space-y-1.5">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      VERIFICATION DOCUMENT
                                    </span>
                                    {selectedStudent.name_correction_proof_path ? (<a href={selectedStudent.name_correction_proof_path} target="_blank" rel="noreferrer" onMouseEnter={() => setPreviewUrl(selectedStudent.name_correction_proof_path)} onMouseLeave={() => setPreviewUrl(null)} onClick={(e: any) => {
                          e.stopPropagation();
                      }} className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-500 hover:underline font-bold animate-in fade-in">
                                        <FileText className="h-4 w-4"/>
                                        View Verification Document
                                      </a>) : (<span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block italic">
                                        No proof document uploaded
                                      </span>)}
                                  </div>
      
                                  <div className="space-y-2">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      PROFILE PHOTO
                                    </span>
                                    {selectedStudent.profile_photo_path ? (<a href={selectedStudent.profile_photo_path} target="_blank" rel="noreferrer" onMouseEnter={() => setPreviewUrl(selectedStudent.profile_photo_path)} onMouseLeave={() => setPreviewUrl(null)} className="relative aspect-square w-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 flex items-center justify-center cursor-pointer hover:border-blue-500 transition block" title="Click to view full size photo in new tab">
                                        <img src={selectedStudent.profile_photo_path} alt="Submission" className="object-cover w-full h-full"/>
                                      </a>) : (<span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block italic">
                                        Photo missing
                                      </span>)}
                                  </div>
      
                                  <div className="space-y-1.5">
                                    <span className="text-[9px] text-slate-400 dark:text-slate-600 font-bold block">
                                      PAYMENT SLIP
                                    </span>
                                    {selectedStudent.payment_slip_path ? (<a href={selectedStudent.payment_slip_path} target="_blank" rel="noreferrer" onMouseEnter={() => setPreviewUrl(selectedStudent.payment_slip_path)} onMouseLeave={() => setPreviewUrl(null)} onClick={(e: any) => {
                          e.stopPropagation();
                      }} className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-500 hover:underline font-bold animate-in fade-in">
                                        <FileText className="h-4 w-4"/>
                                        View Uploaded Slip
                                      </a>) : (<span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block italic">
                                        Receipt missing
                                      </span>)}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>)}
                      </div>)}
      
                    {/* Rejection popup prompt */}
                    {showRejectDialog && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md mx-6 rounded-2xl relative shadow-2xl">
                          <CardHeader>
                            <CardTitle className="text-sm font-bold text-slate-950 dark:text-white uppercase tracking-wider">
                              Provide Rejection Feedback
                            </CardTitle>
                            <CardDescription className="text-[10px] text-slate-500 dark:text-slate-400">
                              Explain the reason for rejecting spelling corrections or
                              documents.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="rejReason" className="sr-only">
                                Rejection Reason
                              </Label>
                              <Input id="rejReason" type="text" required value={rejectReason} onChange={(e: any) => setRejectReason(e.target.value)} placeholder="e.g. Spelling correction does not match NIC, or Payment slip blurry." className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-10"/>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" onClick={() => {
                  setShowRejectDialog(false);
                  setRejectReason("");
              }} className="text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-semibold">
                                Cancel
                              </Button>
                              <Button onClick={handleRejectStudent} disabled={!rejectReason} className="bg-red-600 hover:bg-red-700 text-white font-bold h-9 text-xs rounded-lg px-4">
                                Reject & Unlock
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>)}
                  </div>
    </>
  );
}
