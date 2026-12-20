// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: registry
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Download } from "lucide-react";
import { FileText } from "lucide-react";
import { GraduationCap } from "lucide-react";
import { IdCard } from "lucide-react";
import { InfiniteScrollSentinel } from "../admin-shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search } from "lucide-react";
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";
import { XCircle } from "lucide-react";
import type { ConvocationSession, Degree } from "@/types/database";

export interface AdminTabRegistryProps {
  FACULTIES: any;
  activeConvocationYear: string;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  certGeneratingId: string | null;
  convocationSessions: ConvocationSession[];
  degrees: Degree[];
  filteredRegistryStudents: any;
  generateGraduationListDocx: any;
  generateGraduationListExcel: any;
  generateSessionDetailsDocx: any;
  handleCancelIndividualCertificate: any;
  handleCancelIndividualPass: any;
  handleGenerateIndividualCertificate: any;
  handleGenerateIndividualPass: any;
  passGeneratingId: string | null;
  registryAttendance: string;
  registryClass: string;
  registryDegree: string;
  registryFaculty: string;
  registrySearch: string;
  registrySession: string;
  registryYear: string;
  setRegistryAttendance: React.Dispatch<React.SetStateAction<string>>;
  setRegistryClass: React.Dispatch<React.SetStateAction<string>>;
  setRegistryDegree: React.Dispatch<React.SetStateAction<string>>;
  setRegistryFaculty: React.Dispatch<React.SetStateAction<string>>;
  setRegistrySearch: React.Dispatch<React.SetStateAction<string>>;
  setRegistrySession: React.Dispatch<React.SetStateAction<string>>;
  setRegistryYear: React.Dispatch<React.SetStateAction<string>>;
  setVerLetterInputs: any;
  setVerLetterStudent: any;
  setVisibleRegistryCount: React.Dispatch<React.SetStateAction<number>>;
  visibleRegistryCount: number;
  yearOptions: any;
}

export function AdminTabRegistry({
  FACULTIES,
  activeConvocationYear,
  activeTab,
  certGeneratingId,
  convocationSessions,
  degrees,
  filteredRegistryStudents,
  generateGraduationListDocx,
  generateGraduationListExcel,
  generateSessionDetailsDocx,
  handleCancelIndividualCertificate,
  handleCancelIndividualPass,
  handleGenerateIndividualCertificate,
  handleGenerateIndividualPass,
  passGeneratingId,
  registryAttendance,
  registryClass,
  registryDegree,
  registryFaculty,
  registrySearch,
  registrySession,
  registryYear,
  setRegistryAttendance,
  setRegistryClass,
  setRegistryDegree,
  setRegistryFaculty,
  setRegistrySearch,
  setRegistrySession,
  setRegistryYear,
  setVerLetterInputs,
  setVerLetterStudent,
  setVisibleRegistryCount,
  visibleRegistryCount,
  yearOptions,
}: AdminTabRegistryProps) {
  return (
    <>
      <div className="space-y-6">
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/3 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-950 dark:text-white">
                            Graduation Candidate Registry
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1 mt-1">
                            <span>
                              Comprehensive catalog of all student records for the
                              selected graduation cohort.
                            </span>
                            <span className="font-bold text-blue-600 dark:text-blue-400">
                              Total: {filteredRegistryStudents.length}
                            </span>
                          </CardDescription>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button onClick={generateGraduationListDocx} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold h-9 px-4 rounded-xl flex items-center gap-2 shadow shadow-blue-500/20 shrink-0" disabled={filteredRegistryStudents.length === 0}>
                            <Download className="h-4 w-4"/>
                            Download Graduation List
                          </Button>
                          <Button onClick={generateSessionDetailsDocx} className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold h-9 px-4 rounded-xl flex items-center gap-2 shadow shadow-purple-500/20 shrink-0" disabled={filteredRegistryStudents.length === 0}>
                            <Download className="h-4 w-4"/>
                            Download Session Details List
                          </Button>
                          <Button onClick={generateGraduationListExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-9 px-4 rounded-xl flex items-center gap-2 shadow shadow-emerald-500/20 shrink-0" disabled={filteredRegistryStudents.length === 0}>
                            <Download className="h-4 w-4"/>
                            Export to Excel
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Registry Filters */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
      
                          <div className="space-y-1">
                            <Label htmlFor="regSearch" className="text-[9px] uppercase font-bold text-slate-500">
                              Keyword Search
                            </Label>
                            <div className="relative">
                              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-450"/>
                              <Input id="regSearch" type="text" value={registrySearch} onChange={(e: any) => setRegistrySearch(e.target.value)} placeholder="Name, Index, Reg, NIC..." className="pl-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-600 w-full"/>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="regYear" className="text-[9px] uppercase font-bold text-slate-500">
                              Graduation Year
                            </Label>
                            <select id="regYear" value={registryYear} onChange={(e: any) => setRegistryYear(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              {yearOptions.map((y: any) => (<option key={y} value={y}>
                                  {y}
                                </option>))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="regFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                              Faculty
                            </Label>
                            <select id="regFaculty" value={registryFaculty} onChange={(e: any) => {
              setRegistryFaculty(e.target.value);
              setRegistryDegree("");
          }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Faculties</option>
                              {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                  {f}
                                </option>))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="regDegree" className="text-[9px] uppercase font-bold text-slate-500">
                              Degree
                            </Label>
                            <select id="regDegree" value={registryDegree} onChange={(e: any) => setRegistryDegree(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Degrees</option>
                              {degrees
              .filter((d: any) => !registryFaculty || d.faculty === registryFaculty)
              .map((d: any) => (<option key={d.id} value={d.id}>
                                    {d.name_en}
                                  </option>))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="regSession" className="text-[9px] uppercase font-bold text-slate-500">
                              Session
                            </Label>
                            <select id="regSession" value={registrySession} onChange={(e: any) => setRegistrySession(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Sessions</option>
                              {convocationSessions.length > 0
              ? convocationSessions.map((s: any) => (<option key={s.id || s.session_number} value={String(s.session_number)}>
                                    {s.session_name ||
                      `Session ${s.session_number}`}
                                  </option>))
              : [1, 2, 3, 4].map((s: any) => (<option key={s} value={String(s)}>
                                    Session {s}
                                  </option>))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="regAtt" className="text-[9px] uppercase font-bold text-slate-500">
                              Attendance
                            </Label>
                            <select id="regAtt" value={registryAttendance} onChange={(e: any) => setRegistryAttendance(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100  px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Attendance</option>
                              <option value="true">Attending</option>
                              <option value="false">In Absentia</option>
                              <option value="postponed">Postponed</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="regClass" className="text-[9px] uppercase font-bold text-slate-500">
                              Class / Division
                            </Label>
                            <select id="regClass" value={registryClass} onChange={(e: any) => setRegistryClass(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Classes</option>
                              <option value="First Class">First Class</option>
                              <option value="Second Class (Upper Division)">Second Class (Upper Division)</option>
                              <option value="Second Class (Lower Division)">Second Class (Lower Division)</option>
                              <option value="Merit">Merit</option>
                              <option value="Pass">Pass</option>
                            </select>
                          </div>
                        </div>
      
                        {/* Reset Filters button */}
                        {(registryFaculty ||
              registryDegree ||
              registrySession ||
              registryAttendance ||
              registryClass ||
              registrySearch ||
              registryYear !== activeConvocationYear) && (<div className="flex justify-end">
                              <Button onClick={() => {
                  setRegistryFaculty("");
                  setRegistryDegree("");
                  setRegistrySession("");
                  setRegistryAttendance("");
                  setRegistrySearch("");
                  setRegistryYear(activeConvocationYear);
                  setRegistryClass("");
              }} variant="outline" size="sm" className="text-[11px] h-7 px-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-955 font-semibold">
                                Reset Registry Filters
                              </Button>
                            </div>)}
      
                        {/* Registry Table */}
                        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto">
                          <Table className="text-xs min-w-[1200px]">
                            <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                              <TableRow className="border-b border-slate-200 dark:border-slate-900">
                                <TableHead className="w-10 px-2 py-3 text-center font-bold">#</TableHead>
                                <TableHead className="w-16 px-4 py-3 text-center font-bold">
                                  Photo
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                  Candidate Details
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                  Degree & Faculty
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                  Certificate No
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                  Seating Info
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                  Verification & Attendance
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                  Corrections
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-center">
                                  Receipt
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-center">
                                  Actions
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody className="divide-y divide-slate-200 dark:divide-slate-900 font-medium">
                              {filteredRegistryStudents.length === 0 ? (<TableRow>
                                  <TableCell colSpan={10} className="text-center py-12 text-slate-500 italic">
                                    No candidates matching filters found.
                                  </TableCell>
                                </TableRow>) : (filteredRegistryStudents.slice(0, visibleRegistryCount).map((st: any, index: any) => (<TableRow key={st.id} className="border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                                    {/* Photo Thumbnail */}
                                    <TableCell className="px-2 py-2.5 text-center font-bold text-slate-550">
                                      {index + 1}
                                    </TableCell>
                                    <TableCell className="px-4 py-2.5 text-center">
                                      {st.profile_photo_path ? (<a href={st.profile_photo_path} target="_blank" rel="noopener noreferrer" className="block focus:outline-none" title="Click to view full photo in new tab">
                                          <div className="relative h-10 w-10 mx-auto rounded-full overflow-hidden border border-slate-250 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 hover:ring-2 hover:ring-blue-500 transition-all cursor-pointer">
                                            <img src={st.profile_photo_path} alt="Avatar" className="object-cover h-full w-full"/>
                                          </div>
                                        </a>) : (<div className="h-10 w-10 mx-auto rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                                          N/A
                                        </div>)}
                                    </TableCell>
                                    {/* Candidate Details */}
                                    <TableCell className="px-4 py-2.5">
                                      <div className="font-bold text-slate-800 dark:text-white">
                                        {st.name_with_initials}
                                      </div>
                                      <div className="text-[10px] text-slate-550 dark:text-slate-400 font-mono mt-0.5">
                                        Index: {st.index_no || "-"} | Reg:{" "}
                                        {st.registration_no} | NIC: {st.nic_no}
                                      </div>
                                    </TableCell>
                                    {/* Degree & Faculty */}
                                    <TableCell className="px-4 py-2.5">
                                      <div className="text-slate-800 dark:text-slate-200">
                                        {st.degree_name_en || "N/A"}
                                      </div>
                                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                        {st.faculty}
                                      </div>
                                    </TableCell>
                                    {/* Certificate No */}
                                    <TableCell className="px-4 py-2.5 font-mono font-black text-blue-600 dark:text-blue-400 text-xs">
                                      {st.certificate_number}
                                    </TableCell>
                                    {/* Seating Info */}
                                    <TableCell className="px-4 py-2.5 font-mono font-bold text-slate-700 dark:text-slate-350">
                                      Session{" "}
                                      {st.session_number !== null &&
                  st.session_number !== undefined
                  ? st.session_number
                  : "-"}{" "}
                                      | Seat{" "}
                                      {st.seat_number !== null &&
                  st.seat_number !== undefined
                  ? st.seat_number
                  : "-"}
                                    </TableCell>
                                    {/* Verification & Attendance */}
                                    <TableCell className="px-4 py-2.5 space-y-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${st.verification_status === "Approved"
                  ? "bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-250/20"
                  : st.verification_status ===
                      "Name Correction Requested"
                      ? "bg-yellow-500/10 text-yellow-650 dark:text-yellow-400 border border-yellow-250/20"
                      : "bg-blue-500/10 text-blue-650 dark:text-blue-400 border border-blue-250/20"}`}>
                                          {st.verification_status}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${st.attending_convocation === "postponed" || st.postponed_from_year
                  ? "bg-purple-500/10 text-purple-650 dark:text-purple-400 border border-purple-250/20"
                  : st.attending_convocation === true || st.attending_convocation === "true" || st.attending_convocation === "attending"
                      ? "bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 border border-indigo-250/20"
                      : st.attending_convocation === false || st.attending_convocation === "false" || st.attending_convocation === "in_absentia"
                          ? "bg-slate-500/10 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                          : "bg-amber-500/10 text-amber-650 dark:text-amber-400 border border-amber-250/20"}`}>
                                          {st.attending_convocation === "postponed" || st.postponed_from_year
                  ? st.postponed_from_year
                      ? `Postponed (from ${st.postponed_from_year})`
                      : "Postponed"
                  : st.attending_convocation === true || st.attending_convocation === "true" || st.attending_convocation === "attending"
                      ? "Attending"
                      : st.attending_convocation === false || st.attending_convocation === "false" || st.attending_convocation === "in_absentia"
                          ? "In Absentia"
                          : "Response Pending"}
                                        </span>
                                      </div>
                                    </TableCell>
                                    {/* Corrections */}
                                    <TableCell className="px-4 py-2.5">
                                      {st.name_correction_request ? (<div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 px-2 py-1 rounded text-[10px] text-blue-755 dark:text-blue-400 font-bold max-w-[200px] break-words">
                                          {st.name_correction_request}
                                        </div>) : (<span className="text-slate-450 dark:text-slate-550 italic">
                                          None
                                        </span>)}
                                    </TableCell>
                                    {/* Receipt / Slip */}
                                    <TableCell className="px-4 py-2.5 text-center">
                                      {st.payment_slip_path ? (<a href={st.payment_slip_path} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 transition" title="View Payment Slip">
                                          <FileText className="h-4 w-4"/>
                                        </a>) : (<span className="text-slate-400 dark:text-slate-600 italic">
                                          None
                                        </span>)}
                                    </TableCell>
                                    {/* Actions */}
                                    <TableCell className="px-4 py-2.5 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <Button size="xs" onClick={() => {
                  setVerLetterStudent(st);
                  setVerLetterInputs({
                      yourNumber: "",
                      myNumber: "",
                      refLetterDate: "",
                      addressee: "",
                      staffName: "",
                      staffDesignation: "",
                      medium: "",
                  });
              }} className="h-7 text-[10px] px-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold flex items-center gap-1 shadow shadow-violet-500/20">
                                          <FileText className="h-3.5 w-3.5"/>
                                          Verification Letter
                                        </Button>
                                        {passGeneratingId === st.id ? (<Button size="xs" onClick={handleCancelIndividualPass} className="h-7 text-[10px] px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1 shadow shadow-red-500/20" title="Cancel Student Pass Generation">
                                            <XCircle className="h-3.5 w-3.5"/>
                                            Cancel
                                          </Button>) : (<Button size="xs" onClick={() => handleGenerateIndividualPass(st)} disabled={passGeneratingId !== null || certGeneratingId !== null} className="h-7 text-[10px] px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1 shadow shadow-blue-500/20">
                                            <IdCard className="h-3.5 w-3.5"/>
                                            Pass
                                          </Button>)}
                                        {certGeneratingId === st.id ? (<Button size="xs" onClick={handleCancelIndividualCertificate} className="h-7 text-[10px] px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1 shadow shadow-red-500/20" title="Cancel Certificate Generation">
                                            <XCircle className="h-3.5 w-3.5"/>
                                            Cancel
                                          </Button>) : (<Button size="xs" onClick={() => handleGenerateIndividualCertificate(st)} disabled={certGeneratingId !== null || passGeneratingId !== null} className="h-7 text-[10px] px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 shadow shadow-emerald-500/20">
                                            <GraduationCap className="h-3.5 w-3.5"/>
                                            Certificate
                                          </Button>)}
                                      </div>
                                    </TableCell>
                                  </TableRow>)))}
                            </TableBody>
                          </Table>
                        </div>
                        <InfiniteScrollSentinel onLoadMore={() => setVisibleRegistryCount((prev: any) => prev + 100)} hasMore={visibleRegistryCount < filteredRegistryStudents.length} currentCount={visibleRegistryCount} totalCount={filteredRegistryStudents.length}/>
                      </CardContent>
                    </Card>
                  </div>
    </>
  );
}
