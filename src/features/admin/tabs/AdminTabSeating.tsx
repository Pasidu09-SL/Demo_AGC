// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: seating
"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { AlertTriangle } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";
import { Trash2 } from "lucide-react";
import { UserCheck } from "lucide-react";

export interface AdminTabSeatingProps {
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  dispatcherStudents: any;
  formatSessionDate: (isoDate: string) => string;
  formatSessionTime: (time24: string) => string;
  getDegreeDisplayWithShortFaculty: any;
  handleClearSeatingAllocation: any;
  handleTriggerSeatingAllocation: any;
  loading: boolean;
  sessionAllocations: any;
  setActiveTab: React.Dispatch<React.SetStateAction<| "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff">>;
  setDispatchFacultyFilter: React.Dispatch<React.SetStateAction<string>>;
  setDispatchType: React.Dispatch<React.SetStateAction<"onboarding" | "confirmation" | "in_absentia" | "emergency">>;
}

export function AdminTabSeating({
  activeTab,
  dispatcherStudents,
  formatSessionDate,
  formatSessionTime,
  getDegreeDisplayWithShortFaculty,
  handleClearSeatingAllocation,
  handleTriggerSeatingAllocation,
  loading,
  sessionAllocations,
  setActiveTab,
  setDispatchFacultyFilter,
  setDispatchType,
}: AdminTabSeatingProps) {
  return (
    <>
      <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
                        <span>Seating Allocation Control</span>
                        <InfoTooltip content="Runs algorithms to generate seat numbers and certificate serials sequentially for groups assigned to sessions."/>
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Run sequential seating and certificate numbering algorithms
                        for student groups after session assignments.
                      </p>
                    </div>
      
                    <div className="space-y-4">
                      {sessionAllocations.length === 0 ? (<Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm p-6 text-center">
                          <span className="text-xs text-slate-400 dark:text-slate-600 font-semibold italic">
                            No groups found. Please configure faculties and ingest
                            students first.
                          </span>
                        </Card>) : (sessionAllocations.map((group: any) => {
              const hasSession = group.sessions && group.sessions.length > 0;
              const canAllocate = hasSession && group.totalAttendingCount > 0;
              return (<Card key={group.groupName} className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm overflow-hidden">
                              <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                {/* Group Info & Stats */}
                                <div className="space-y-2 flex-1">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                      {group.groupName}
                                    </h3>
      
                                    {/* Session Badge */}
                                    {hasSession ? (group.sessions.map((s: any) => (<React.Fragment key={s.sessionNumber}>
                                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                                            Date: {s.sessionDate
                          ? formatSessionDate(s.sessionDate)
                          : "Not configured"}
                                          </span>
                                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                                            Time: {s.sessionTime
                          ? formatSessionTime(s.sessionTime)
                          : "Not configured"}
                                          </span>
                                        </React.Fragment>))) : (<span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/20 text-red-655 dark:text-red-400 border border-red-100 dark:border-red-950/30">
                                        No Session Allocated
                                      </span>)}
      
                                    {/* Seating Allocation Status Badge */}
                                    {group.totalAttendingCount === 0 ? (<span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                        No Candidates Attending
                                      </span>) : group.isSeatingAllocated ? (<span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-1">
                                        <Check className="h-3 w-3"/> Allocated
                                      </span>) : (<span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50 flex items-center gap-1 animate-pulse">
                                        <AlertCircle className="h-3 w-3"/> Pending Seating
                                      </span>)}
                                  </div>
      
                                  {/* Attending count summary */}
                                  <div className="text-xs text-slate-500">
                                    <span className="font-semibold text-slate-700 dark:text-slate-350">
                                      {group.totalAttendingCount} Approved Candidates Attending
                                    </span>{" "}
                                    across {group.degreeCount} academic programs.
                                  </div>
      
                                  {/* Degrees list directly in order of the session */}
                                  {group.degrees.length > 0 && (<div className="space-y-1.5 pt-2 max-w-3xl">
                                      <div className="pl-2 border-l border-slate-200 dark:border-slate-800/60 space-y-1">
                                        {group.degrees.map((deg: any) => (<div key={deg.id} className="flex items-start justify-between gap-4 text-xs py-1">
                                            <span className="text-slate-600 dark:text-slate-400 font-medium break-words leading-relaxed">
                                              {getDegreeDisplayWithShortFaculty(deg)}
                                            </span>
                                            <span className="font-bold text-slate-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 shrink-0 text-right min-w-[90px] text-xs self-start">
                                              {deg.attendingCount} Attending
                                            </span>
                                          </div>))}
                                      </div>
                                    </div>)}
                                </div>
      
                                {/* Seating Actions */}
                                <div className="flex items-center gap-2 lg:self-center shrink-0">
                                  {/* Allocate Seating Button */}
                                  <Button onClick={() => handleTriggerSeatingAllocation(group.groupName)} disabled={loading ||
                      !canAllocate ||
                      group.isSeatingAllocated} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4 flex items-center gap-1.5 shadow disabled:opacity-50">
                                    {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : (<UserCheck className="h-4 w-4"/>)}
                                    Allocate Seating
                                  </Button>
      
                                  {/* Clear Seating Button */}
                                  <Button variant="outline" onClick={() => handleClearSeatingAllocation(group.groupName, group.sessionNumber)} disabled={loading ||
                      !group.isSeatingAllocated} className="border-slate-200 dark:border-slate-800 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-bold h-9 rounded-lg px-3 flex items-center gap-1.5">
                                    <Trash2 className="h-4 w-4"/>
                                    Clear Seating
                                  </Button>
                                </div>
                              </div>
                              {/* Session warning messages for pending emails */}
                              {group.isSeatingAllocated && group.sessions && (() => {
                      const warnings = group.sessions.map((s: any) => {
                          const pendingEmailsCount = dispatcherStudents.filter((st: any) => st.session_number === s.sessionNumber &&
                              st.verification_status === "Approved" &&
                              st.attending_convocation === true &&
                              !st.confirmation_email_sent).length;
                          if (pendingEmailsCount > 0) {
                              return (<div key={`warning-${s.sessionNumber}`} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between text-xs text-amber-700 dark:text-amber-400 animate-in fade-in">
                                        <div className="flex items-center gap-2 font-medium">
                                          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500 shrink-0"/>
                                          <span>
                                            Seating is allocated for <strong>Session {s.sessionNumber}</strong>, but <strong className="text-yellow-600 dark:text-yellow-400 font-bold">{pendingEmailsCount}</strong> confirmation email{pendingEmailsCount > 1 ? "s are" : " is"} still pending dispatch.
                                          </span>
                                        </div>
                                        <Button size="xs" variant="ghost" onClick={() => {
                                      setDispatchType("confirmation");
                                      setDispatchFacultyFilter("");
                                      setActiveTab("dispatch");
                                  }} className="h-7 text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-bold flex items-center gap-1 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 rounded-lg px-2 animate-in fade-in duration-200">
                                          Go to Dispatcher
                                          <ArrowRight className="h-3.5 w-3.5"/>
                                        </Button>
                                      </div>);
                          }
                          return null;
                      }).filter(Boolean);
                      if (warnings.length > 0) {
                          return (<div className="px-6 pb-6 border-t border-slate-100 dark:border-slate-800/50 pt-4 flex flex-col gap-2">
                                      {warnings}
                                    </div>);
                      }
                      return null;
                  })()}
                            </Card>);
          }))}
                    </div>
                  </div>
    </>
  );
}
