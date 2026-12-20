// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: degrees
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import { ChevronUp } from "lucide-react";
import { Edit } from "lucide-react";
import { GripVertical } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export interface AdminTabDegreesProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  degreeStagingResults: any;
  degrees: Degree[];
  draggedDegree: any;
  filterRegFaculty: string;
  filterRegType: string;
  filteredDegrees: any;
  handleDegreeDragEnd: any;
  handleDegreeDragStart: any;
  handleDegreeDrop: any;
  handleDeleteDegree: any;
  handleDragOver: any;
  handleEditClick: any;
  handleImportDegreesExcel: any;
  handleMoveDegree: any;
  isDegreeBatchValid: boolean;
  loading: boolean;
  searchDegreeQuery: string;
  setFilterRegFaculty: React.Dispatch<React.SetStateAction<string>>;
  setFilterRegType: React.Dispatch<React.SetStateAction<string>>;
  setSearchDegreeQuery: React.Dispatch<React.SetStateAction<string>>;
  setShowAddDegreeModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowDegreeStagingModal: React.Dispatch<React.SetStateAction<boolean>>;
}

export function AdminTabDegrees({
  FACULTIES,
  activeTab,
  degreeStagingResults,
  degrees,
  draggedDegree,
  filterRegFaculty,
  filterRegType,
  filteredDegrees,
  handleDegreeDragEnd,
  handleDegreeDragStart,
  handleDegreeDrop,
  handleDeleteDegree,
  handleDragOver,
  handleEditClick,
  handleImportDegreesExcel,
  handleMoveDegree,
  isDegreeBatchValid,
  loading,
  searchDegreeQuery,
  setFilterRegFaculty,
  setFilterRegType,
  setSearchDegreeQuery,
  setShowAddDegreeModal,
  setShowDegreeStagingModal,
}: AdminTabDegreesProps) {
  return (
    <>
      <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                      {/* Table displaying Degrees */}
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between pb-4">
                          <div>
                            <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                              <span>Degree Registry</span>
                              <InfoTooltip content="Stores the configured degrees across all faculties. These degrees map onto student records to dynamically verify coursework requirements."/>
                            </CardTitle>
                            <CardDescription className="text-[11px] text-slate-500 flex flex-col gap-1 mt-0.5">
                              <div className="flex flex-wrap gap-x-4 gap-y-1">
                                <span>Currently configured academic programs.</span>
                                <span className="font-bold text-blue-655 dark:text-blue-450">
                                  Total University Degrees: {degrees.length}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                                Excel sheet headers must contain in order:{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">Faculty</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">F.No</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">English Title</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">Sinhala Title</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">Tamil Title</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">Type</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">Start Date</code>,{" "}
                                <code className="font-mono text-blue-600 dark:text-blue-400">Duration</code>.
                              </span>
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            {degreeStagingResults.length > 0 && (<div className="flex items-center gap-1.5 mr-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-1 px-2.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${isDegreeBatchValid ? "bg-emerald-500" : "bg-red-500"}`}/>
                                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 font-sans">
                                  Staging ({degreeStagingResults.length} rows)
                                </span>
                                <Button variant="link" onClick={() => setShowDegreeStagingModal(true)} className="p-0 text-[10px] h-auto font-bold text-blue-600 dark:text-blue-400 hover:underline ml-1">
                                  Open Preview
                                </Button>
                              </div>)}
                            <input type="file" id="degreeExcelUpload" accept=".xlsx, .xls" className="hidden" onChange={handleImportDegreesExcel}/>
                            <Button onClick={() => document.getElementById("degreeExcelUpload")?.click()} variant="outline" className="border-slate-200 dark:border-slate-850 text-blue-650 hover:text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-xs font-bold h-8 rounded-lg px-3 flex items-center gap-1.5">
                              <Upload className="h-4 w-4"/>
                              Import from Excel
                            </Button>
                            <Button onClick={() => setShowAddDegreeModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-8 text-xs rounded-lg px-3 flex items-center gap-1.5 shadow">
                              <Plus className="h-4 w-4"/>
                              Add Degree
                            </Button>
                          </div>
                        </CardHeader>
      
                        <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
                          <div className="mx-4 mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
                            <div className="space-y-1">
                              <Label htmlFor="degSearch" className="text-[9px] uppercase font-bold text-slate-500">
                                Keyword Search
                              </Label>
                              <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-450"/>
                                <Input id="degSearch" type="text" value={searchDegreeQuery} onChange={(e: any) => setSearchDegreeQuery(e.target.value)} placeholder="Code or name..." className="pl-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-600 w-full"/>
                              </div>
                            </div>
      
                            <div className="space-y-1">
                              <Label htmlFor="degFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                                Faculty
                              </Label>
                              <select id="degFaculty" value={filterRegFaculty} onChange={(e: any) => setFilterRegFaculty(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                <option value="">All Faculties</option>
                                {FACULTIES.map((fac: any) => (<option key={fac} value={fac}>
                                    {fac}
                                  </option>))}
                              </select>
                            </div>
      
                            <div className="space-y-1">
                              <Label htmlFor="degType" className="text-[9px] uppercase font-bold text-slate-500">
                                Type
                              </Label>
                              <select id="degType" value={filterRegType} onChange={(e: any) => setFilterRegType(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                <option value="">All Types</option>
                                <option value="Internal">Internal</option>
                                <option value="External">External</option>
                              </select>
                            </div>
      
                            {(filterRegFaculty || filterRegType || searchDegreeQuery) && (<div className="flex items-end justify-start">
                                <Button onClick={() => {
                  setFilterRegFaculty("");
                  setFilterRegType("");
                  setSearchDegreeQuery("");
              }} variant="outline" size="sm" className="text-xs font-bold border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-700 h-8 rounded-lg">
                                  Clear Filters
                                </Button>
                              </div>)}
                          </div>
                          <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4 ">
                            <Table className="text-xs">
                              <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                                <TableRow className="border-b border-slate-200 dark:border-slate-900">
                                  <TableHead className="w-10 px-2 py-3 text-center font-bold"></TableHead>
                                  <TableHead className="w-10 px-2 py-3 text-center font-bold">#</TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Faculty
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    No
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Name (English / Sinhala / Tamil)
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Type
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Start Date
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Duration
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-right">
                                    Action
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody className="divide-y divide-slate-100 dark:divide-slate-900 font-medium">
                                {filteredDegrees.length === 0 ? (<TableRow>
                                    <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                                      No degrees registered or matching selected
                                      filters.
                                    </TableCell>
                                  </TableRow>) : (filteredDegrees.map((d: any, index: any) => {
              const facultyDegrees = degrees.filter((fd: any) => fd.faculty === d.faculty);
              const degIdx = facultyDegrees.findIndex((fd: any) => fd.id === d.id);
              const isFirst = degIdx === 0;
              const isLast = degIdx === facultyDegrees.length - 1;
              return (<TableRow key={d.id} draggable={!loading} onDragStart={(e: any) => handleDegreeDragStart(e, d)} onDragOver={handleDragOver} onDragEnd={handleDegreeDragEnd} onDrop={(e: any) => handleDegreeDrop(e, d)} className={`border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors ${draggedDegree?.id === d.id ? "opacity-40 border-dashed border-blue-500" : ""}`}>
                                        <TableCell className="w-10 px-2 py-2.5 text-center">
                                          <div className="cursor-grab active:cursor-grabbing text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 flex justify-center">
                                            <GripVertical className="h-4 w-4"/>
                                          </div>
                                        </TableCell>
                                        <TableCell className="px-2 py-2.5 text-center font-bold text-slate-550">
                                          {index + 1}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-800 dark:text-white">
                                          {d.faculty}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">
                                          <div className="flex items-center gap-1.5">
                                            <div className="flex items-center gap-0.5">
                                              <Button variant="ghost" size="icon" onClick={() => handleMoveDegree(d, "up")} disabled={isFirst || loading} className="h-6 w-6 text-slate-600 hover:text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md disabled:opacity-20 transition" title="Move Degree Up">
                                                <ChevronUp className="h-3.5 w-3.5"/>
                                              </Button>
                                              <Button variant="ghost" size="icon" onClick={() => handleMoveDegree(d, "down")} disabled={isLast || loading} className="h-6 w-6 text-slate-600 hover:text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md disabled:opacity-20 transition" title="Move Degree Down">
                                                <ChevronDown className="h-3.5 w-3.5"/>
                                              </Button>
                                            </div>
                                            <span>{d.degree_no}</span>
                                          </div>
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-800 dark:text-slate-300">
                                          <div className="font-bold text-slate-900 dark:text-white">
                                            {d.name_en}
                                          </div>
                                          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                                            {d.name_si} | {d.name_ta}
                                          </div>
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5">
                                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.type === "Internal"
                      ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20"}`}>
                                            {d.type}
                                          </span>
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-700 dark:text-slate-300 font-medium text-xs">
                                          {d.start_date || "-"}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-slate-700 dark:text-slate-300 font-medium text-xs">
                                          {d.duration || "-"}
                                        </TableCell>
                                        <TableCell className="px-4 py-2.5 text-right">
                                          <div className="flex items-center justify-end gap-1">
                                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(d)} className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-955/20 rounded-xl" title="Edit Degree details">
                                              <Edit className="h-4 w-4"/>
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteDegree(d.id)} className="h-8 w-8 text-red-655 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-955/20 rounded-xl" title="Delete Degree">
                                              <Trash2 className="h-4 w-4"/>
                                            </Button>
                                          </div>
                                        </TableCell>
                                      </TableRow>);
          }))}
                              </TableBody>
                            </Table>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
    </>
  );
}
