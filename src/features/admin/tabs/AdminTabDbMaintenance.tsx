// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: db_maintenance
"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Download } from "lucide-react";
import { Info } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";
import { Upload } from "lucide-react";

export interface AdminTabDbMaintenanceProps {
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  handleDownloadBackup: any;
  isDragOver: boolean;
  loading: boolean;
  restoreFile: File | null;
  restoreLoading: boolean;
  restoreProgressStep: number;
  setIsDragOver: React.Dispatch<React.SetStateAction<boolean>>;
  setRestoreFile: React.Dispatch<React.SetStateAction<File | null>>;
  setShowConfirmModal: React.Dispatch<React.SetStateAction<boolean>>;
  staffUser: any;
  triggerAlert: any;
}

export function AdminTabDbMaintenance({
  activeTab,
  handleDownloadBackup,
  isDragOver,
  loading,
  restoreFile,
  restoreLoading,
  restoreProgressStep,
  setIsDragOver,
  setRestoreFile,
  setShowConfirmModal,
  staffUser,
  triggerAlert,
}: AdminTabDbMaintenanceProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
                      {/* System Backup Card */}
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm self-start">
                        <CardHeader>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <Download className="h-5 w-5 text-blue-650 dark:text-blue-500"/>
                            <span>System Backup</span>
                            <InfoTooltip content="Generates an archive containing all relational tables as SQL statements and physical student documents from storage buckets."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Generate and download a complete system snapshot.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-xs text-slate-500 leading-relaxed">
                            Compiles all relational tables (degrees, students, staff,
                            timeline windows, email templates, layout configurations,
                            and activity logs) into a plain-text SQL schema and data
                            dump. Simultaneously bundles all physical student photos
                            and payment slip media assets from cloud storage into a
                            unified archive.
                          </p>
      
                          <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50/50 dark:bg-slate-950/20 p-3.5 rounded-xl border border-slate-100 dark:border-slate-900 leading-normal">
                            <Info className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5"/>
                            <span>
                              <strong>Backup contains:</strong> Complete PostgreSQL
                              structure and alphanumeric row inserts, alongside
                              physical folders for storage buckets.
                            </span>
                          </div>
      
                          <Button onClick={handleDownloadBackup} disabled={loading || restoreLoading} className="w-full bg-blue-600 hover:bg-blue-750 text-white font-bold h-9 rounded-lg text-xs flex items-center justify-center gap-2 transition shadow shadow-blue-500/20">
                            {loading ? (<>
                                <Loader2 className="h-4 w-4 animate-spin"/>
                                Generating Backup...
                              </>) : (<>
                                <Download className="h-4 w-4"/>
                                Generate & Download System Backup
                              </>)}
                          </Button>
                        </CardContent>
                      </Card>
      
                      {/* System Restoration Card */}
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm self-start">
                        <CardHeader>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <Upload className="h-5 w-5 text-red-650 dark:text-red-500"/>
                            <span>System Restoration</span>
                            <InfoTooltip content="Uploads a previously backed-up ZIP archive to restore the entire system to a previous state."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Restore system state and physical assets from a ZIP
                            archive.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex items-start gap-2.5 p-3.5 bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 rounded-xl text-xs font-semibold leading-relaxed">
                            <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5"/>
                            <span>
                              <strong>Notice:</strong> Please modify the registration
                              window settings to <strong>"Closed"</strong> before
                              initiating a recovery, preventing transaction conflicts
                              from active students.
                            </span>
                          </div>
      
                          {/* Drag-and-Drop file uploader */}
                          <div onDragOver={(e: any) => {
              e.preventDefault();
              setIsDragOver(true);
          }} onDragLeave={() => setIsDragOver(false)} onDrop={(e: any) => {
              e.preventDefault();
              setIsDragOver(false);
              if (restoreLoading)
                  return;
              const files = e.dataTransfer.files;
              if (files && files[0]) {
                  const file = files[0];
                  if (file.name.toLowerCase().endsWith(".zip")) {
                      setRestoreFile(file);
                  }
                  else {
                      triggerAlert(false, "Restoration strictly accepts only .zip archive file extensions.");
                  }
              }
          }} className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${isDragOver
              ? "border-blue-500 bg-blue-50/20 dark:bg-blue-950/10 scale-[0.99]"
              : "border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50/50 dark:hover:bg-slate-955/10"} ${restoreLoading ? "opacity-50 pointer-events-none" : ""}`}>
                            <input type="file" id="restoreFileInput" accept=".zip" className="hidden" disabled={restoreLoading} onChange={(e: any) => {
              const file = e.target.files?.[0];
              if (file) {
                  if (file.name.toLowerCase().endsWith(".zip")) {
                      setRestoreFile(file);
                  }
                  else {
                      triggerAlert(false, "Restoration strictly accepts only .zip archive file extensions.");
                  }
              }
          }}/>
                            <label htmlFor="restoreFileInput" className="cursor-pointer space-y-2 block">
                              <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-950 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
                                <Upload className="h-5 w-5"/>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-350">
                                  {restoreFile
              ? restoreFile.name
              : "Drag & drop backup .zip archive"}
                                </p>
                                <p className="text-[10px] text-slate-400 dark:text-slate-550">
                                  {restoreFile
              ? `Size: ${(restoreFile.size / (1024 * 1024)).toFixed(2)} MB`
              : "or click to browse local folders"}
                                </p>
                              </div>
                            </label>
                          </div>
      
                          {/* Progress feedback */}
                          {restoreLoading && (<div className="space-y-2 p-3.5 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin text-blue-500"/>
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                  Restoration in progress...
                                </span>
                              </div>
                              <p className="text-xs text-blue-600 dark:text-blue-400 font-bold pl-6 animate-pulse">
                                {restoreProgressStep === 1
                  ? "Step 1/2: Rebuilding Database Tables..."
                  : "Step 2/2: Synchronizing Media Storage Buckets..."}
                              </p>
                            </div>)}
      
                          <Button onClick={() => setShowConfirmModal(true)} disabled={!restoreFile || restoreLoading} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-9 rounded-lg text-xs flex items-center justify-center gap-2 transition shadow shadow-red-500/15">
                            <Upload className="h-4 w-4"/>
                            Execute Full System Restore
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
    </>
  );
}
