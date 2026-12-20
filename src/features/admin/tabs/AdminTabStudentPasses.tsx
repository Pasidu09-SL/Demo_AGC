// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: student_passes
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
import { FileText } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { RefreshCw } from "lucide-react";
import { XCircle } from "lucide-react";
import type { Degree } from "@/types/database";

export interface AdminTabStudentPassesProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  degrees: Degree[];
  handleCancelPass: any;
  handleRestartPass: any;
  handleTriggerPass: any;
  loading: boolean;
  passDegreeId: string;
  passFaculty: string;
  passStatus: any;
  setPassDegreeId: React.Dispatch<React.SetStateAction<string>>;
  setPassFaculty: React.Dispatch<React.SetStateAction<string>>;
}

export function AdminTabStudentPasses({
  FACULTIES,
  activeTab,
  degrees,
  handleCancelPass,
  handleRestartPass,
  handleTriggerPass,
  loading,
  passDegreeId,
  passFaculty,
  passStatus,
  setPassDegreeId,
  setPassFaculty,
}: AdminTabStudentPassesProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Bulk Pass Compilation Pipeline */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                          <span>Bulk Student Pass Compilation Pipeline</span>
                          <InfoTooltip content="Generates duplex printing A4 sheets containing two student admission passes per sheet."/>
                        </CardTitle>
                        <CardDescription className="text-[11px] text-slate-500">
                          Compile and download printable pass sheets in bulk for a selected degree.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6 text-center py-8">
                        <div className="max-w-md mx-auto space-y-4">
                          <FileText className="h-12 w-12 text-blue-600 dark:text-blue-500 mx-auto animate-pulse"/>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            Duplex student pass compilation
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Select a faculty and a degree from the dropdowns below, then trigger the compilation thread.
                            The compiled output PDF maps two students per sheet (Page 1 Front, Page 2 Back) ready for duplex printing.
                          </p>
      
                          {passStatus.status === "idle" ? (<div className="space-y-4">
                              <div className="space-y-3 text-left bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                                <div className="space-y-1.5">
                                  <Label htmlFor="passFaculty" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                    Select Faculty
                                  </Label>
                                  <select id="passFaculty" value={passFaculty} onChange={(e: any) => setPassFaculty(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-10 font-bold">
                                    <option value="">Select Faculty</option>
                                    {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                        {f}
                                      </option>))}
                                  </select>
                                </div>
      
                                <div className="space-y-1.5">
                                  <Label htmlFor="passDegree" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                    Select Degree
                                  </Label>
                                  <select id="passDegree" value={passDegreeId} onChange={(e: any) => setPassDegreeId(e.target.value)} disabled={!passFaculty} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-10 disabled:opacity-50 font-bold">
                                    <option value="">Select Degree</option>
                                    {passFaculty &&
                  degrees
                      .filter((d: any) => d.faculty === passFaculty)
                      .map((d: any) => (<option key={d.id} value={d.id}>
                                            {d.name_en} ({d.type})
                                          </option>))}
                                  </select>
                                </div>
                              </div>
      
                              <Button onClick={handleTriggerPass} disabled={loading || !passFaculty || !passDegreeId} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-50">
                                {loading ? (<Loader2 className="h-5 w-5 animate-spin"/>) : (<RefreshCw className="h-4 w-4"/>)}
                                Trigger Generation Queue
                              </Button>
                            </div>) : passStatus.status === "processing" ? (<div className="space-y-3">
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                <span>
                                  {passStatus.total > 0
                  ? `Compiling pass sheets (${passStatus.current} / ${passStatus.total})`
                  : "Initialising compilation worker…"}
                                </span>
                                <span className="font-bold text-blue-600 dark:text-blue-500">
                                  {passStatus.total > 0
                  ? `${Math.round((passStatus.current / passStatus.total) * 100)}%`
                  : "…"}
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 dark:bg-slate-955 h-2.5 rounded-full overflow-hidden border border-slate-200 dark:border-slate-900">
                                {passStatus.total > 0 ? (<div className="bg-blue-600 h-full transition-all duration-500 ease-out" style={{
                      width: `${Math.max(2, (passStatus.current / passStatus.total) * 100)}%`,
                  }}/>) : (
              // Indeterminate animation while the worker starts up
              <div className="bg-blue-600 h-full w-1/3 animate-pulse rounded-full"/>)}
                              </div>
                              <div className="text-[10px] text-slate-500 italic">
                                Isolated background worker thread active.
                              </div>
                              <Button onClick={handleCancelPass} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-9 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all mt-2">
                                <XCircle className="h-4 w-4"/>
                                Cancel Student Pass Generation
                              </Button>
                            </div>) : passStatus.status === "completed" ? (<div className="space-y-4">
                              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
                                <Check className="h-4 w-4 text-emerald-650"/>
                                Compilation completed! {passStatus.total}{" "}
                                passes merged successfully.
                              </div>
                              <a href={passStatus.outputPath} download className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-blue-500/20">
                                <Download className="h-4 w-4"/>
                                Download Printing Master PDF
                              </a>
                              <Button variant="link" onClick={handleRestartPass} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 text-xs mt-2">
                                Restart Generation
                              </Button>
                            </div>) : (<div className="space-y-4">
                              <div className="p-3 bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-500/35 text-red-700 dark:text-red-300 rounded-xl text-xs font-semibold">
                                Compilation Failed: {passStatus.error}
                              </div>
                              <Button onClick={handleTriggerPass} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs">
                                Retry Generation
                              </Button>
                            </div>)}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
    </>
  );
}
