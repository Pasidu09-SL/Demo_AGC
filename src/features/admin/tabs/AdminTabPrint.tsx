// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: print
"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Download } from "lucide-react";
import { GraduationCap } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { RefreshCw } from "lucide-react";
import { Trash2 } from "lucide-react";
import { XCircle } from "lucide-react";
import type { Degree } from "@/types/database";

export interface AdminTabPrintProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  degrees: Degree[];
  handleCancelPrint: any;
  handleResetCertificateNumbering: any;
  handleRestartPrint: any;
  handleTriggerPrint: any;
  isSelectedDegreeGenerated: any;
  loading: boolean;
  printDegreeId: string;
  printFaculty: string;
  printStatus: any;
  setPrintDegreeId: React.Dispatch<React.SetStateAction<string>>;
  setPrintFaculty: React.Dispatch<React.SetStateAction<string>>;
  staffUser: any;
}

export function AdminTabPrint({
  FACULTIES,
  activeTab,
  degrees,
  handleCancelPrint,
  handleResetCertificateNumbering,
  handleRestartPrint,
  handleTriggerPrint,
  isSelectedDegreeGenerated,
  loading,
  printDegreeId,
  printFaculty,
  printStatus,
  setPrintDegreeId,
  setPrintFaculty,
  staffUser,
}: AdminTabPrintProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Document Compiler Pipeline */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                          <span>Document Compiler Pipeline</span>
                          <InfoTooltip content="Automates the generation of printable PDFs by merging student records with pre-configured layout templates."/>
                        </CardTitle>
                        <CardDescription className="text-[11px] text-slate-500">
                          Programmatic coordinate-based duplex layout compiling
                          engine.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6 text-center py-12">
                        <div className="max-w-md mx-auto space-y-4">
                          <GraduationCap className="h-16 w-16 text-blue-600 dark:text-blue-500 mx-auto animate-bounce"/>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            Duplex Master PDF Compilation
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            This triggers a background worker compiler that loads
                            pre-uploaded cached layouts (Internal Front/Back, External
                            Front/Back), loops through all verified candidates
                            alphabetically, injects names and certificate serial
                            numbers at pixel locations, and exports a single
                            printing-ready PDF with alternating front and back pages.
                          </p>
      
                          {printStatus.status === "idle" ? (<div className="space-y-4">
                              <div className="space-y-3 text-left bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                                <div className="space-y-1.5">
                                  <Label htmlFor="printFacultySelect" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                    Select Faculty
                                  </Label>
                                  <select id="printFacultySelect" value={printFaculty} onChange={(e: any) => setPrintFaculty(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-10 font-bold">
                                    <option value="">Select Faculty</option>
                                    {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                        {f}
                                      </option>))}
                                  </select>
                                </div>
      
                                <div className="space-y-1.5">
                                  <Label htmlFor="printDegreeSelect" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                    Select Degree
                                  </Label>
                                  <select id="printDegreeSelect" value={printDegreeId} onChange={(e: any) => setPrintDegreeId(e.target.value)} disabled={!printFaculty} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-10 disabled:opacity-50 font-bold">
                                    <option value="">Select Degree</option>
                                    {printFaculty &&
                  degrees
                      .filter((d: any) => d.faculty === printFaculty)
                      .map((d: any) => (<option key={d.id} value={d.id}>
                                            {d.name_en} ({d.type})
                                          </option>))}
                                  </select>
                                </div>
                              </div>
      
                              {isSelectedDegreeGenerated && (<div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-xl text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-start gap-2">
                                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5"/>
                                  <div>
                                    <span>Certificates have already been generated for this subject.</span>
                                    <p className="text-[11px] font-normal text-amber-700 dark:text-amber-400 mt-0.5">
                                      To re-generate certificates for this or previously generated subjects, you must click Reset Certificate Numbering below.
                                    </p>
                                  </div>
                                </div>)}
      
                              <Button onClick={handleTriggerPrint} disabled={loading || !printFaculty || !printDegreeId || isSelectedDegreeGenerated} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-50">
                                {loading ? (<Loader2 className="h-5 w-5 animate-spin"/>) : (<RefreshCw className="h-4 w-4"/>)}
                                Trigger Compilation Queue
                              </Button>
      
                              {staffUser?.role === "Administrator" && (<Button onClick={handleResetCertificateNumbering} disabled={loading} variant="outline" className="w-full border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-650 hover:text-red-750 dark:text-red-400 dark:hover:text-red-300 font-bold h-11 rounded-xl text-xs flex items-center justify-center gap-2 transition mt-2">
                                  <Trash2 className="h-4 w-4"/>
                                  Reset Certificate Numbering
                                </Button>)}
      
                            </div>) : printStatus.status === "processing" ? (<div className="space-y-3">
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                <span>
                                  Compiling page maps ({printStatus.current} /{" "}
                                  {printStatus.total})
                                </span>
                                <span className="font-bold text-blue-600 dark:text-blue-500">
                                  {Math.round((printStatus.current / printStatus.total) * 100)}
                                  %
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 dark:bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-200 dark:border-slate-900">
                                <div className="bg-blue-600 h-full transition-all duration-300" style={{
                  width: `${(printStatus.current / printStatus.total) * 100}%`,
              }}/>
                              </div>
                              <div className="text-[10px] text-slate-500 italic">
                                Isolated background worker thread active. Server
                                responsive.
                              </div>
                              <Button onClick={handleCancelPrint} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-9 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all mt-2">
                                <XCircle className="h-4 w-4"/>
                                Cancel Certificate Generation
                              </Button>
                            </div>) : printStatus.status === "completed" ? (<div className="space-y-4">
                              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
                                <Check className="h-4 w-4 text-emerald-650"/>
                                Compilation completed! {printStatus.total}{" "}
                                certificates merged successfully.
                              </div>
                              <a href={printStatus.outputPath} download className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-blue-500/20">
                                <Download className="h-4 w-4"/>
                                Download Printing Master PDF
                              </a>
                              <Button variant="link" onClick={handleRestartPrint} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 text-xs mt-2">
                                Restart Generation
                              </Button>
                            </div>) : (<div className="space-y-4">
                              <div className="p-3 bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-500/35 text-red-700 dark:text-red-300 rounded-xl text-xs font-semibold">
                                Compilation Failed: {printStatus.error}
                              </div>
                              <Button onClick={handleTriggerPrint} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs">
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
