// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: ingest
"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Edit } from "lucide-react";
import { InfiniteScrollSentinel } from "../admin-shared";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { Plus } from "lucide-react";
import { Search } from "lucide-react";
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";
import { Trash2 } from "lucide-react";
import { Upload } from "lucide-react";
import type { Degree } from "@/types/database";

export interface AdminTabIngestProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  degrees: Degree[];
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  filteredIngestStudents: any;
  formatSlashDateStr: (dateStr: string | null | undefined) => string;
  handleBulkDeleteStudents: any;
  handleDeleteStudent: any;
  handleIngestFileChange: any;
  handleStudentDragEnter: any;
  handleStudentDragLeave: any;
  handleStudentDragOver: any;
  handleStudentDrop: any;
  ingestDegreeFilter: string;
  ingestDegreeId: string;
  ingestFaculty: string;
  ingestFacultyFilter: string;
  ingestFile: File | null;
  ingestSearchIndex: string;
  isDraggingStudentFile: boolean;
  loading: boolean;
  renderStagingGrid: any;
  selectedIngestStudents: string[];
  setEditingStudent: any;
  setIngestDegreeFilter: React.Dispatch<React.SetStateAction<string>>;
  setIngestDegreeId: React.Dispatch<React.SetStateAction<string>>;
  setIngestFaculty: React.Dispatch<React.SetStateAction<string>>;
  setIngestFacultyFilter: React.Dispatch<React.SetStateAction<string>>;
  setIngestSearchIndex: React.Dispatch<React.SetStateAction<string>>;
  setManualStudent: any;
  setSelectedIngestStudents: React.Dispatch<React.SetStateAction<string[]>>;
  setShowManualAddModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowStagingModal: React.Dispatch<React.SetStateAction<boolean>>;
  setVisibleIngestCount: React.Dispatch<React.SetStateAction<number>>;
  stagingResults: any;
  visibleIngestCount: number;
}

export function AdminTabIngest({
  FACULTIES,
  activeTab,
  degrees,
  fileInputRef,
  filteredIngestStudents,
  formatSlashDateStr,
  handleBulkDeleteStudents,
  handleDeleteStudent,
  handleIngestFileChange,
  handleStudentDragEnter,
  handleStudentDragLeave,
  handleStudentDragOver,
  handleStudentDrop,
  ingestDegreeFilter,
  ingestDegreeId,
  ingestFaculty,
  ingestFacultyFilter,
  ingestFile,
  ingestSearchIndex,
  isDraggingStudentFile,
  loading,
  renderStagingGrid,
  selectedIngestStudents,
  setEditingStudent,
  setIngestDegreeFilter,
  setIngestDegreeId,
  setIngestFaculty,
  setIngestFacultyFilter,
  setIngestSearchIndex,
  setManualStudent,
  setSelectedIngestStudents,
  setShowManualAddModal,
  setShowStagingModal,
  setVisibleIngestCount,
  stagingResults,
  visibleIngestCount,
}: AdminTabIngestProps) {
  return (
    <>
      <div className="space-y-6">
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <span>Student Onboarding</span>
                            <InfoTooltip content="Import student lists from official Excel templates by selecting a faculty and degree, or add individual students manually."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500 mt-0.5 flex flex-col gap-1">
                            <span>Upload official Excel student registry list or add a candidate manually.</span>
                            <span className="text-[11px] text-slate-600 dark:text-slate-400">
                              Excel sheet headers must contain in order:{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">No</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Name with Initials</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Full Name</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Registration No</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Index No</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Effective Date</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Class</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Final GPA</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">NIC No</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Email Address</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Postal Address</code>,{" "}
                              <code className="font-mono text-blue-600 dark:text-blue-400">Contact No</code>.
                            </span>
                          </CardDescription>
                        </div>
                        <Button onClick={() => {
              setManualStudent({
                  registration_no: "",
                  index_no: "",
                  nic_no: "",
                  full_name: "",
                  name_with_initials: "",
                  email: "",
                  contact_no: "",
                  address: "",
                  gpa: "",
                  class: "",
                  faculty: "",
                  degree_id: "",
                  effective_date: "",
              });
              setShowManualAddModal(true);
          }} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5">
                          <Plus className="h-4 w-4"/>
                          Add Student
                        </Button>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="space-y-4">
                          {/* Faculty & Degree Selection Row */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <Label htmlFor="ingestFaculty" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Target Faculty <span className="text-red-500">*</span>
                              </Label>
                              <select id="ingestFaculty" value={ingestFaculty} onChange={(e: any) => {
              setIngestFaculty(e.target.value);
              setIngestDegreeId("");
          }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2.5 rounded-lg focus:outline-none h-10 font-bold">
                                <option value="">-- Select Faculty --</option>
                                {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                    {f}
                                  </option>))}
                              </select>
                            </div>
      
                            <div className="space-y-1.5">
                              <Label htmlFor="ingestDegree" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Target Degree <span className="text-red-500">*</span>
                              </Label>
                              <select id="ingestDegree" value={ingestDegreeId} onChange={(e: any) => setIngestDegreeId(e.target.value)} disabled={!ingestFaculty} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2.5 rounded-lg focus:outline-none h-10 font-bold disabled:opacity-50 disabled:cursor-not-allowed">
                                <option value="">-- Select Degree --</option>
                                {ingestFaculty &&
              degrees
                  .filter((d: any) => d.faculty === ingestFaculty)
                  .map((d: any) => (<option key={d.id} value={d.id}>
                                        {d.name_en} ({d.type})
                                      </option>))}
                              </select>
                            </div>
                          </div>
      
                          {/* Upload Dropzone */}
                          <div onDragOver={ingestFaculty && ingestDegreeId ? handleStudentDragOver : undefined} onDragEnter={ingestFaculty && ingestDegreeId ? handleStudentDragEnter : undefined} onDragLeave={ingestFaculty && ingestDegreeId ? handleStudentDragLeave : undefined} onDrop={ingestFaculty && ingestDegreeId ? handleStudentDrop : undefined} className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${!ingestFaculty || !ingestDegreeId
              ? 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 opacity-60 cursor-not-allowed'
              : isDraggingStudentFile
                  ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 shadow-xl scale-[1.01] ring-4 ring-blue-500/20'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50'}`}>
                            {!ingestFaculty || !ingestDegreeId ? (<div className="space-y-2 py-2">
                                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2"/>
                                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                                  File Selection Disabled
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-500">
                                  Please select target faculty and degree above to activate file upload.
                                </p>
                              </div>) : isDraggingStudentFile ? (<div className="space-y-2 pointer-events-none py-2">
                                <Upload className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto animate-bounce"/>
                                <p className="text-sm font-bold text-blue-700 dark:text-blue-300">
                                  Drop Student Registry Excel file here to upload
                                </p>
                                <p className="text-xs text-blue-600/80 dark:text-blue-400/80">
                                  Release file to begin validation & staging preview
                                </p>
                              </div>) : (<>
                                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2"/>
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                  {ingestFile ? ingestFile.name : 'Select or drag & drop Student Registry Excel file (.xlsx, .csv)'}
                                </p>
                                <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleIngestFileChange} className="hidden" id="student-excel-input" disabled={!ingestFaculty || !ingestDegreeId}/>
                                <div className="mt-4 flex justify-center gap-3">
                                  <Button type="button" variant="outline" size="sm" disabled={!ingestFaculty || !ingestDegreeId} onClick={() => document.getElementById('student-excel-input')?.click()} className="text-xs font-bold">
                                    Browse Excel File
                                  </Button>
      
                                  {loading && (<div className="flex items-center text-xs font-medium text-blue-600 gap-1.5">
                                      <Loader2 className="w-4 h-4 animate-spin"/>
                                      <span>Parsing & Validating...</span>
                                    </div>)}
                                </div>
                              </>)}
                          </div>
                        </div>
      
                        {/* Validation Staging Grid - Inline Normal View */}
                        {stagingResults.length > 0 && (<div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-550 dark:text-slate-400">
                                Staging Data details are loaded.
                              </span>
                              <Button variant="outline" onClick={() => setShowStagingModal(true)} className="border-slate-200 dark:border-slate-800 text-blue-600 hover:text-blue-750 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-xs font-bold h-8 rounded-lg px-3">
                                Re-open Pop-up View
                              </Button>
                            </div>
                            {renderStagingGrid(false)}
                          </div>)}
                      </CardContent>
                    </Card>
      
                    {/* Imported Students Management Section */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm mt-6">
                      <CardHeader className="flex flex-row items-center justify-between pb-4">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <span>Imported Students Registry</span>
                            <InfoTooltip content="All raw candidate entries currently uploaded to the database, prior to verification or email dispatch. Manage or bulk delete these rows to clear cohorts."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                            <span>Manage and clean imported student records. Use bulk delete
                              to undo wrong Excel ingestion sheets.
                            </span>
                            <span className="font-bold text-blue-600 dark:text-blue-400">
                              Total: {filteredIngestStudents.length}
                            </span>
                          </CardDescription>
                        </div>
                        {selectedIngestStudents.length > 0 && (<Button onClick={handleBulkDeleteStudents} className="bg-red-600 hover:bg-red-700 text-white font-bold h-9 text-xs rounded-lg px-4 shadow flex items-center gap-1.5">
                            <Trash2 className="h-4 w-4"/>
                            Bulk Delete Selected ({selectedIngestStudents.length})
                          </Button>)}
                      </CardHeader>
                      <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
                        {/* Filters Row */}
                        <div className="mx-4 mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
                          <div className="space-y-1">
                            <Label htmlFor="ingestSearch" className="text-[9px] uppercase font-bold text-slate-500">
                              Keyword Search
                            </Label>
                            <div className="relative">
                              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-450"/>
                              <Input id="ingestSearch" value={ingestSearchIndex} onChange={(e: any) => setIngestSearchIndex(e.target.value)} placeholder="Search by reg, index, name..." className="pl-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-600 w-full"/>
                            </div>
                          </div>
      
                          <div className="space-y-1">
                            <Label htmlFor="ingestFacultyFilt" className="text-[9px] uppercase font-bold text-slate-500">
                              Faculty
                            </Label>
                            <select id="ingestFacultyFilt" value={ingestFacultyFilter} onChange={(e: any) => {
              setIngestFacultyFilter(e.target.value);
              setIngestDegreeFilter("");
          }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Faculties</option>
                              {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                  {f}
                                </option>))}
                            </select>
                          </div>
      
                          <div className="space-y-1">
                            <Label htmlFor="ingestDegreeFilt" className="text-[9px] uppercase font-bold text-slate-500">
                              Degree
                            </Label>
                            <select id="ingestDegreeFilt" value={ingestDegreeFilter} onChange={(e: any) => setIngestDegreeFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                              <option value="">All Degrees</option>
                              {degrees
              .filter((d: any) => !ingestFacultyFilter ||
              d.faculty === ingestFacultyFilter)
              .map((d: any) => (<option key={d.id} value={d.id}>
                                    {d.name_en} ({d.type})
                                  </option>))}
                            </select>
                          </div>
      
                          {(ingestFacultyFilter || ingestDegreeFilter || ingestSearchIndex) && (<div className="flex items-end justify-start">
                              <Button onClick={() => {
                  setIngestFacultyFilter("");
                  setIngestDegreeFilter("");
                  setIngestSearchIndex("");
              }} variant="outline" size="sm" className="text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 h-8 rounded-lg">
                                Clear Filters
                              </Button>
                            </div>)}
                        </div>
      
                        {/* Students Table */}
                        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4 ">
                          <div className="overflow-x-auto">
                            <Table className="w-full min-w-[800px] border-collapse text-left">
                              <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                                <TableRow className="border-b border-slate-100 dark:border-slate-900">
                                  <TableHead className="w-10 px-4 py-3">
                                    <input type="checkbox" checked={filteredIngestStudents.length > 0 &&
              filteredIngestStudents.every((s: any) => selectedIngestStudents.includes(s.id))} onChange={(e: any) => {
              if (e.target.checked) {
                  const allIds = filteredIngestStudents.map((s: any) => s.id);
                  setSelectedIngestStudents(Array.from(new Set([
                      ...selectedIngestStudents,
                      ...allIds,
                  ])));
              }
              else {
                  const allIds = filteredIngestStudents.map((s: any) => s.id);
                  setSelectedIngestStudents(selectedIngestStudents.filter((id: any) => !allIds.includes(id)));
              }
          }} className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"/>
                                  </TableHead>
                                  <TableHead className="w-10 px-2 py-3 text-center font-bold text-xs">#</TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-48">
                                    Registration & Index No
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                                    Full Name & NIC
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                                    Email & Contact
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-48">
                                    Faculty & Degree
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs text-center">
                                    FGPA & Class
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                                    Address
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                                    Effective Date
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-20 text-center">
                                    Action
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {filteredIngestStudents.length === 0 ? (<TableRow>
                                    <TableCell colSpan={10} className="text-center py-8 text-slate-400 dark:text-slate-500 italic text-xs">
                                      No imported student records found matching the
                                      filters.
                                    </TableCell>
                                  </TableRow>) : (filteredIngestStudents.slice(0, visibleIngestCount).map((st: any, index: any) => (<TableRow key={st.id} className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                                      <TableCell className="px-4 py-3">
                                        <input type="checkbox" checked={selectedIngestStudents.includes(st.id)} onChange={(e: any) => {
                  if (e.target.checked) {
                      setSelectedIngestStudents([
                          ...selectedIngestStudents,
                          st.id,
                      ]);
                  }
                  else {
                      setSelectedIngestStudents(selectedIngestStudents.filter((id: any) => id !== st.id));
                  }
              }} className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"/>
                                      </TableCell>
                                      <TableCell className="px-2 py-3 text-center font-bold text-slate-550 text-xs">
                                        {index + 1}
                                      </TableCell>
                                      <TableCell className="px-4 py-3 font-mono text-xs">
                                        <div className="font-bold text-slate-850 dark:text-white">
                                          {st.registration_no}
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-500 mt-0.5">
                                          {st.index_no || "-"}
                                        </div>
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-xs">
                                        <div className="font-bold text-slate-850 dark:text-white">
                                          {st.name_with_initials}
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-500 font-mono mt-0.5">
                                          NIC: {st.nic_no}
                                        </div>
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-xs">
                                        <div className="font-bold text-slate-800 dark:text-slate-300">
                                          {st.email}
                                        </div>
                                        <div className="text-[10px] text-slate-500 mt-0.5">
                                          {st.contact_no}
                                        </div>
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-xs">
                                        <div className="font-semibold text-slate-800 dark:text-slate-300">
                                          {st.faculty}
                                        </div>
                                        <div className="text-[10px] text-slate-500 mt-0.5">
                                          {st.degree_name_en}
                                        </div>
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-xs text-center">
                                        <div className="font-bold text-slate-800 dark:text-slate-200">
                                          {" "}
                                          {st.gpa !== null && st.gpa !== undefined
                  ? st.gpa
                  : "-"}
                                        </div>
                                        <div className="text-[10px] text-slate-500 mt-0.5">
                                          {st.class || "-"}
                                        </div>
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-xs max-w-[200px] truncate" title={st.address}>
                                        {st.address}
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-xs whitespace-nowrap text-center">
                                        <div className="text-[10px] text-slate-600 dark:text-slate-400">
                                          <span className="font-semibold"></span>{" "}
                                          {st.effective_date
                  ? formatSlashDateStr(st.effective_date)
                  : "-"}
                                        </div>
                                      </TableCell>
                                      <TableCell className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-1.5">
                                          <Button size="xs" onClick={() => setEditingStudent(st)} className="h-7 text-[10px] px-2.5 rounded-lg bg-blue-650 hover:bg-blue-750 text-black dark:text-white font-bold flex items-center gap-1 shadow shadow-blue-500/20">
                                            <Edit className="h-3.5 w-3.5"/>
                                            Edit
                                          </Button>
                                          <Button variant="ghost" size="xs" onClick={() => handleDeleteStudent(st.id)} className="text-red-500 hover:text-red-750 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50/50 dark:hover:bg-red-950/20 font-bold">
                                            Delete
                                          </Button>
                                        </div>
                                      </TableCell>
                                    </TableRow>)))}
                              </TableBody>
                            </Table>
                          </div>
                          <InfiniteScrollSentinel onLoadMore={() => setVisibleIngestCount((prev: any) => prev + 100)} hasMore={visibleIngestCount < filteredIngestStudents.length} currentCount={visibleIngestCount} totalCount={filteredIngestStudents.length}/>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
    </>
  );
}
