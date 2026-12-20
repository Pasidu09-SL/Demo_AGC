// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: dispatch
"use client";

import { sitePath } from "@/sitePath";
import { demoFetch as fetch } from "@/demo";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { InfiniteScrollSentinel } from "../admin-shared";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail } from "lucide-react";
import { Search } from "lucide-react";
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";
import { Tooltip } from "@/components/ui/tooltip";
import { TooltipContent } from "@/components/ui/tooltip";
import { TooltipTrigger } from "@/components/ui/tooltip";
import type { Degree } from "@/types/database";

export interface AdminTabDispatchProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  degrees: Degree[];
  dispatchDegreeFilter: string;
  dispatchFacultyFilter: string;
  dispatchResponseFilter: "" | "submitted" | "pending";
  dispatchSearchRegNo: string;
  dispatchStatusFilter: "" | "Sent" | "Pending";
  dispatchType: "onboarding" | "confirmation" | "in_absentia" | "emergency";
  emailsSentCount: number;
  emergencyBody: string;
  emergencySubject: string;
  handleDispatchEmails: any;
  handleInsertPlaceholder: any;
  loadDispatcherStudents: any;
  loading: boolean;
  pendingConfirmationCount: any;
  pendingInAbsentiaCount: any;
  pendingOnboardingCount: any;
  selectedDispatcherStudents: any;
  setDispatchDegreeFilter: React.Dispatch<React.SetStateAction<string>>;
  setDispatchFacultyFilter: React.Dispatch<React.SetStateAction<string>>;
  setDispatchResponseFilter: React.Dispatch<React.SetStateAction<"" | "submitted" | "pending">>;
  setDispatchSearchRegNo: React.Dispatch<React.SetStateAction<string>>;
  setDispatchStatusFilter: React.Dispatch<React.SetStateAction<"" | "Sent" | "Pending">>;
  setDispatchType: React.Dispatch<React.SetStateAction<"onboarding" | "confirmation" | "in_absentia" | "emergency">>;
  setEmergencyBody: React.Dispatch<React.SetStateAction<string>>;
  setEmergencySubject: React.Dispatch<React.SetStateAction<string>>;
  setSelectedDispatcherStudents: any;
  setVisibleDispatcherCount: React.Dispatch<React.SetStateAction<number>>;
  triggerAlert: any;
  visibleDispatcherCount: number;
  visibleDispatcherStudents: any;
}

export function AdminTabDispatch({
  FACULTIES,
  activeTab,
  degrees,
  dispatchDegreeFilter,
  dispatchFacultyFilter,
  dispatchResponseFilter,
  dispatchSearchRegNo,
  dispatchStatusFilter,
  dispatchType,
  emailsSentCount,
  emergencyBody,
  emergencySubject,
  handleDispatchEmails,
  handleInsertPlaceholder,
  loadDispatcherStudents,
  loading,
  pendingConfirmationCount,
  pendingInAbsentiaCount,
  pendingOnboardingCount,
  selectedDispatcherStudents,
  setDispatchDegreeFilter,
  setDispatchFacultyFilter,
  setDispatchResponseFilter,
  setDispatchSearchRegNo,
  setDispatchStatusFilter,
  setDispatchType,
  setEmergencyBody,
  setEmergencySubject,
  setSelectedDispatcherStudents,
  setVisibleDispatcherCount,
  triggerAlert,
  visibleDispatcherCount,
  visibleDispatcherStudents,
}: AdminTabDispatchProps) {
  return (
    <>
      <div className="space-y-6">
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4">
                        <div className="flex-1 space-y-3">
                          <div>
                            <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                              <span>Email Dispatcher</span>
                              <InfoTooltip content="The dispatcher manages two phases: 1. Onboarding: Sends magic link credentials to new candidates, enabling them to log in and upload files. 2. Confirmation: Sends finalized seating, session, and certificate serial details to approved candidates. 3. Emergency: Broadcasts custom announcements."/>
                            </CardTitle>
                            <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                              <span>
                                {dispatchType === "confirmation"
              ? "Manually send graduation seat and session confirmation details to approved candidates."
              : dispatchType === "in_absentia"
                  ? "Manually send in absentia registration confirmation details to approved candidates."
                  : dispatchType === "emergency"
                      ? "Compose and send custom emergency announcements or urgent notifications to selected candidates."
                      : "Manually send onboarding magic link access emails to candidates (Daily limit: 300)."}
                              </span>
                              {/*} <span className="font-bold text-blue-655 dark:text-blue-450">
            Total Candidates: {dispatcherStudents.length}
          </span>
          <span className="font-bold text-indigo-650 dark:text-indigo-450">
            Filtered: {visibleDispatcherStudents.length}
          </span>*/}
                            </CardDescription>
                          </div>
                          {/* Visual Daily Email Quota Bar */}
                          <div className="p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 max-w-sm">
                            <div className="flex justify-between items-center mb-1.5">
                              <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-400 tracking-wider">
                                Daily Email Quota
                              </span>
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-400">
                                {emailsSentCount}/300 Sent (
                                {Math.max(0, 300 - emailsSentCount)} left)
                              </span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div className={`h-1.5 rounded-full transition-all duration-500 ${emailsSentCount >= 270
              ? "bg-red-500"
              : emailsSentCount >= 200
                  ? "bg-amber-500"
                  : "bg-blue-600"}`} style={{
              width: `${Math.min(100, (emailsSentCount / 300) * 105)}%`,
          }}/>
                            </div>
                          </div>
                        </div>
                        <Button onClick={handleDispatchEmails} disabled={loading || selectedDispatcherStudents.length === 0} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4 shadow flex items-center gap-1.5 shrink-0 self-start md:self-center">
                          <Mail className="h-4 w-4"/>
                          Dispatch Emails ({selectedDispatcherStudents.length}{" "}
                          selected)
                        </Button>
                      </CardHeader>
                      <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
                        <div className="p-4 pb-0">
                          <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl w-fit flex-wrap gap-1">
                            <Tooltip>
                              <TooltipTrigger onClick={() => setDispatchType("onboarding")} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${dispatchType === "onboarding"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                                Portal Access Details (
                                <span className="text-yellow-600 dark:text-yellow-400 font-bold">
                                  {pendingOnboardingCount} pending
                                </span>
                                )
                              </TooltipTrigger>
                              <TooltipContent>
                                Onboarding emails containing unique magic login links
                                for candidate access.
                              </TooltipContent>
                            </Tooltip>
      
                            <Tooltip>
                              <TooltipTrigger onClick={() => setDispatchType("confirmation")} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${dispatchType === "confirmation"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                                Seat Confirmation Details (
                                <span className="text-yellow-600 dark:text-yellow-400 font-bold">
                                  {pendingConfirmationCount} pending
                                </span>
                                )
                              </TooltipTrigger>
                              <TooltipContent>
                                Graduation seat and session confirmation details sent
                                to approved candidates.
                              </TooltipContent>
                            </Tooltip>
      
                            <Tooltip>
                              <TooltipTrigger onClick={() => setDispatchType("in_absentia")} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${dispatchType === "in_absentia"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                                In Absentia Emails (
                                <span className="text-yellow-600 dark:text-yellow-400 font-bold">
                                  {pendingInAbsentiaCount} pending
                                </span>
                                )
                              </TooltipTrigger>
                              <TooltipContent>
                                Notification emails for students graduating in
                                absentia (delivery and collections).
                              </TooltipContent>
                            </Tooltip>
      
                            <Tooltip>
                              <TooltipTrigger onClick={() => setDispatchType("emergency")} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${dispatchType === "emergency"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                                Announcement
                              </TooltipTrigger>
                              <TooltipContent>
                                Broadcast custom announcements to selected students.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </div>
      
                        {dispatchType === "emergency" && (<div className="p-4 mx-4 mt-4 bg-amber-500/5 dark:bg-amber-500/5 border border-amber-200/60 dark:border-amber-900/30 rounded-xl space-y-4 text-left">
                            <div className="flex items-center gap-2">
                              <div>
                                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Compose Announcement</h4>
                                <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                                  Compose a custom announcement or direct notification to send to selected candidates. You can use placeholders like{' '}
                                  <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-[9px] text-blue-600 dark:text-blue-400">
                                    {'{{student_name}}'}
                                  </code>
                                  ,{' '}
                                  <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-[9px] text-blue-600 dark:text-blue-400">
                                    {'{{index_no}}'}
                                  </code>
                                  , and{' '}
                                  <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-[9px] text-blue-600 dark:text-blue-400">
                                    {'{{registration_no}}'}
                                  </code>{' '}
                                  which will be dynamically customized for each recipient.
                                </p>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="space-y-1">
                                <Label htmlFor="emergencySubject" className="text-[10px] uppercase font-bold text-slate-500">
                                  Email Subject <span className="text-red-500">*</span>
                                </Label>
                                <Input id="emergencySubject" value={emergencySubject} onChange={(e: any) => setEmergencySubject(e.target.value)} placeholder="e.g., IMPORTANT: Convocation Date Changed / Emergency Update" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs rounded-lg h-9 font-medium"/>
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <Label htmlFor="emergencyBody" className="text-[10px] uppercase font-bold text-slate-500">
                                    Message Body (HTML supported) <span className="text-red-500">*</span>
                                  </Label>
                                  <select onChange={(e: any) => {
                  if (e.target.value) {
                      handleInsertPlaceholder(e.target.value);
                      e.target.value = ""; // Reset selection
                  }
              }} className="bg-blue-50 dark:bg-blue-950 border border-blue-300 dark:border-blue-700 rounded text-[10px] px-1.5 py-0.5 h-6 text-blue-700 dark:text-blue-300 font-bold focus:outline-none cursor-pointer" title="Insert Placeholder" defaultValue="">
                                    <option value="" disabled>Insert Placeholder</option>
                                    <option value="{{student_name}}">Student Name</option>
                                    <option value="{{index_no}}">Index Number</option>
                                    <option value="{{registration_no}}">Registration Number</option>
                                    <option value="{{faculty}}">Faculty</option>
                                    <option value="{{session_number}}">Session Number</option>
                                    <option value="{{session_date}}">Session Date</option>
                                    <option value="{{session_time}}">Session Time</option>
                                  </select>
                                </div>
                                <textarea id="emergencyBody" value={emergencyBody} onChange={(e: any) => setEmergencyBody(e.target.value)} placeholder="Type your official announcement or direct notification here..." rows={5} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-850 dark:text-slate-100 px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"/>
                              </div>
                            </div>
                          </div>)}
      
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900 mx-4 mt-4 text-left">
      
                          <div className="space-y-1">
                            <Label htmlFor="dispSearch" className="text-[9px] uppercase font-bold text-slate-500">
                              Keyword Search
                            </Label>
                            <div className="relative">
                              <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-slate-455 pointer-events-none"/>
                              <Input id="dispSearch" value={dispatchSearchRegNo} onChange={(e: any) => setDispatchSearchRegNo(e.target.value)} placeholder="Name, Reg No, Email..." className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg pl-8 h-8 placeholder-slate-450 dark:placeholder-slate-600"/>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="dispFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                              Faculty
                            </Label>
                            <select id="dispFaculty" value={dispatchFacultyFilter} onChange={(e: any) => {
              setDispatchFacultyFilter(e.target.value);
              setDispatchDegreeFilter("");
          }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Faculties</option>
                              {FACULTIES.map((fac: any) => (<option key={fac} value={fac}>
                                  {fac}
                                </option>))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="dispDegree" className="text-[9px] uppercase font-bold text-slate-500">
                              Degree
                            </Label>
                            <select id="dispDegree" value={dispatchDegreeFilter} onChange={(e: any) => setDispatchDegreeFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Degrees</option>
                              {degrees
              .filter((d: any) => !dispatchFacultyFilter ||
              d.faculty === dispatchFacultyFilter)
              .map((deg: any) => (<option key={deg.id} value={deg.id}>
                                    {deg.name_en}
                                  </option>))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="dispStatus" className="text-[9px] uppercase font-bold text-slate-500">
                              Email Status
                            </Label>
                            <select id="dispStatus" value={dispatchStatusFilter} onChange={(e: any) => setDispatchStatusFilter(e.target.value as any)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Statuses</option>
                              <option value="Sent">Sent</option>
                              <option value="Pending">Pending</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="dispResponseStatus" className="text-[9px] uppercase font-bold text-slate-500">
                              Response Status
                            </Label>
                            <select id="dispResponseStatus" value={dispatchResponseFilter} onChange={(e: any) => setDispatchResponseFilter(e.target.value as any)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Responses</option>
                              <option value="pending">Pending Response</option>
                              <option value="submitted">Response Submitted</option>
                            </select>
                          </div>
                        </div>
      
                        {/* Reset dispatcher filters button */}
                        {(dispatchFacultyFilter ||
              dispatchDegreeFilter ||
              dispatchSearchRegNo ||
              dispatchStatusFilter ||
              dispatchResponseFilter) && (<div className="flex justify-end px-4 mt-2">
                              <Button onClick={() => {
                  setDispatchFacultyFilter("");
                  setDispatchDegreeFilter("");
                  setDispatchSearchRegNo("");
                  setDispatchStatusFilter("");
                  setDispatchResponseFilter("");
              }} variant="outline" size="sm" className="text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 h-8 rounded-lg">
                                Clear Filters
                              </Button>
                            </div>)}
      
                        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4 ">
                          <div className="overflow-x-auto">
                            <Table className="text-xs">
                              <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                                <TableRow className="border-b border-slate-200 dark:border-slate-900">
                                  <TableHead className="w-12 text-center px-4 py-3">
                                    <input type="checkbox" checked={visibleDispatcherStudents.length > 0 &&
              visibleDispatcherStudents
                  .slice(0, 100)
                  .every((s: any) => selectedDispatcherStudents.includes(s.id))} onChange={(e: any) => {
              if (e.target.checked) {
                  const idsToSelect = visibleDispatcherStudents
                      .slice(0, 100)
                      .map((s: any) => s.id);
                  setSelectedDispatcherStudents(Array.from(new Set([
                      ...selectedDispatcherStudents,
                      ...idsToSelect,
                  ])));
                  if (visibleDispatcherStudents.length > 100) {
                      triggerAlert(false, "Selection limited to 100 students at a time.");
                  }
              }
              else {
                  const idsToDeselect = visibleDispatcherStudents.map((s: any) => s.id);
                  setSelectedDispatcherStudents(selectedDispatcherStudents.filter((id: any) => !idsToDeselect.includes(id)));
              }
          }} className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"/>
                                  </TableHead>
                                  <TableHead className="w-10 px-2 py-3 text-center font-bold text-xs">#</TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Student Name
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Registration No
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Faculty
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    {dispatchType === "confirmation"
              ? "Seating Info"
              : dispatchType === "in_absentia"
                  ? "Session Details"
                  : "Email Address"}
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Status
                                  </TableHead>
                                  {dispatchType === "onboarding" && (<TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-center w-40">
                                      Timeline Bypass
                                    </TableHead>)}
                                  {(dispatchType === "confirmation" || dispatchType === "in_absentia") && (<TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-right">
                                      Certificate No
                                    </TableHead>)}
                                </TableRow>
                              </TableHeader>
                              <TableBody className="divide-y divide-slate-100 dark:divide-slate-900 font-medium">
                                {visibleDispatcherStudents.length === 0 ? (<TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-slate-500 italic">
                                      No students found matching current filters.
                                    </TableCell>
                                  </TableRow>) : (visibleDispatcherStudents.slice(0, visibleDispatcherCount).map((student: any, index: any) => {
              const isChecked = selectedDispatcherStudents.includes(student.id);
              const magicLink = `${window.location.origin}${sitePath("/student/")}`;
              return (<TableRow key={student.id} className="border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                                        <TableCell className="px-4 py-2.5 text-center">
                                          <input type="checkbox" checked={isChecked} onChange={(e: any) => {
                      if (e.target.checked) {
                          setSelectedDispatcherStudents((prev: any) => [...prev, student.id]);
                      }
                      else {
                          setSelectedDispatcherStudents((prev: any) => prev.filter((id: any) => id !== student.id));
                      }
                  }} className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"/>
                                        </TableCell>
                                        <TableCell className="px-2 py-2.5 text-center font-bold text-slate-550 text-xs">
                                          {index + 1}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-800 dark:text-white font-bold">
                                          {student.name_with_initials}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-900 dark:text-white font-mono">
                                          {student.registration_no}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-550 dark:text-slate-400">
                                          {student.faculty}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-550 dark:text-slate-400 font-mono">
                                          {dispatchType === "confirmation"
                      ? `Session ${student.session_number ?? "TBD"} | Seat ${student.seat_number ?? "TBD"}`
                      : dispatchType === "in_absentia"
                          ? `Session ${student.session_number ?? "TBD"} | In Absentia`
                          : student.email}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5">
                                          {dispatchType === "emergency" ? (<span className={`px-2 py-0.5 rounded text-[9px] font-bold ${student.verification_status === "Approved"
                          ? "bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20"
                          : student.verification_status === "Name Correction Requested"
                              ? "bg-rose-500/10 text-rose-650 dark:text-rose-450 border border-rose-200 dark:border-rose-500/20"
                              : "bg-amber-500/10 text-amber-650 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20"}`}>
                                              {student.verification_status}
                                            </span>) : (<span className={`px-2 py-0.5 rounded text-[9px] font-bold ${(dispatchType === "onboarding"
                          ? student.email_sent
                          : student.confirmation_email_sent)
                          ? "bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-650 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20"}`}>
                                              {(dispatchType === "onboarding"
                          ? student.email_sent
                          : student.confirmation_email_sent)
                          ? "Sent"
                          : "Pending"}
                                            </span>)}
                                        </TableCell>
                                        {dispatchType === "onboarding" && (<TableCell className="px-4 py-2.5 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                              <Button size="xs" onClick={() => {
                          if (magicLink) {
                              navigator.clipboard.writeText(magicLink);
                              triggerAlert(true, "Magic link copied to clipboard.");
                          }
                          else {
                              triggerAlert(false, "Magic token not generated yet.");
                          }
                      }} disabled={!student.magic_token} className="h-6 text-[10px] px-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/30 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold rounded">
                                                Copy Link
                                              </Button>
                                              <Button variant="ghost" size="xs" onClick={async () => {
                          const nextBypass = !student.timeline_bypass;
                          try {
                              const res = await fetch("/api/admin/review", {
                                  method: "POST",
                                  headers: {
                                      "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                      studentId: student.id,
                                      action: "toggle_bypass",
                                      bypassState: nextBypass,
                                  }),
                              });
                              if (res.ok) {
                                  triggerAlert(true, nextBypass
                                      ? "Bypass granted. Candidate can register even when portal is closed."
                                      : "Bypass revoked.");
                                  loadDispatcherStudents();
                              }
                              else {
                                  const json = await res.json();
                                  triggerAlert(false, json.error ||
                                      "Failed to update bypass.");
                              }
                          }
                          catch {
                              triggerAlert(false, "Connection error.");
                          }
                      }} className="h-6 text-[10px] px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded">
                                                {student.timeline_bypass
                          ? "Revoke"
                          : "Grant"}
                                              </Button>
                                            </div>
                                          </TableCell>)}
                                        {(dispatchType === "confirmation" || dispatchType === "in_absentia") && (<TableCell className="px-4 py-2.5 text-right font-mono">
                                            <span className="font-bold text-blue-600 dark:text-blue-400 text-xs">
                                              {student.certificate_number || "Unallocated"}
                                            </span>
                                          </TableCell>)}
                                      </TableRow>);
          }))}
                              </TableBody>
                            </Table>
                          </div>
                          <InfiniteScrollSentinel onLoadMore={() => setVisibleDispatcherCount((prev: any) => prev + 100)} hasMore={visibleDispatcherCount < visibleDispatcherStudents.length} currentCount={visibleDispatcherCount} totalCount={visibleDispatcherStudents.length}/>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
    </>
  );
}
