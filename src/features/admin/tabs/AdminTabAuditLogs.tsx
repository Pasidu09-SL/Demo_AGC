// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: audit_logs
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Download } from "lucide-react";
import { InfiniteScrollSentinel } from "../admin-shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCw } from "lucide-react";
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";

export interface AdminTabAuditLogsProps {
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  exportAuditLogsToExcel: any;
  filteredAuditLogs: any;
  formatTimestampDDMMYYYY: any;
  isLogsSpinning: boolean;
  loadAuditLogs: any;
  logDateFrom: string;
  logDateTo: string;
  logSearchAction: string;
  logSearchActor: string;
  logSearchEventType: string;
  logSearchQuery: string;
  logSearchSeverity: string;
  setIsLogsSpinning: React.Dispatch<React.SetStateAction<boolean>>;
  setLogDateFrom: React.Dispatch<React.SetStateAction<string>>;
  setLogDateTo: React.Dispatch<React.SetStateAction<string>>;
  setLogSearchAction: React.Dispatch<React.SetStateAction<string>>;
  setLogSearchActor: React.Dispatch<React.SetStateAction<string>>;
  setLogSearchEventType: React.Dispatch<React.SetStateAction<string>>;
  setLogSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setLogSearchSeverity: React.Dispatch<React.SetStateAction<string>>;
  setVisibleAuditLogsCount: React.Dispatch<React.SetStateAction<number>>;
  staffUser: any;
  visibleAuditLogsCount: number;
}

export function AdminTabAuditLogs({
  activeTab,
  exportAuditLogsToExcel,
  filteredAuditLogs,
  formatTimestampDDMMYYYY,
  isLogsSpinning,
  loadAuditLogs,
  logDateFrom,
  logDateTo,
  logSearchAction,
  logSearchActor,
  logSearchEventType,
  logSearchQuery,
  logSearchSeverity,
  setIsLogsSpinning,
  setLogDateFrom,
  setLogDateTo,
  setLogSearchAction,
  setLogSearchActor,
  setLogSearchEventType,
  setLogSearchQuery,
  setLogSearchSeverity,
  setVisibleAuditLogsCount,
  staffUser,
  visibleAuditLogsCount,
}: AdminTabAuditLogsProps) {
  return (
    <>
      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                        <div className="space-y-1">
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white">
                            System-wide Activity Audit Logs
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Review logs of all student profiles, status overrides, and
                            administrative actions.
                          </CardDescription>
                        </div>
                        <Button variant="outline" size="icon" onClick={async () => {
              setIsLogsSpinning(true);
              await loadAuditLogs();
              setTimeout(() => setIsLogsSpinning(false), 600);
          }} disabled={isLogsSpinning} title="Refresh activity logs" className="h-8 w-8 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-xl shrink-0 transition-all active:scale-90">
                          <RefreshCw className={`h-3.5 w-3.5 ${isLogsSpinning ? 'animate-spin' : ''}`}/>
                        </Button>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Logs filter inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 bg-slate-100/30 dark:bg-slate-950/20 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
      
                          <div className="space-y-1">
                            <Label htmlFor="logStudent" className="text-[9px] uppercase font-bold text-slate-500">
                              Student
                            </Label>
                            <Input id="logStudent" type="text" value={logSearchQuery} onChange={(e: any) => setLogSearchQuery(e.target.value)} placeholder="Search Student..." className="bg-white dark:bg-slate-950 text-xs h-8 rounded-lg"/>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="logActor" className="text-[9px] uppercase font-bold text-slate-500">
                              Actor (Admin)
                            </Label>
                            <Input id="logActor" type="text" value={logSearchActor} onChange={(e: any) => setLogSearchActor(e.target.value)} placeholder="Search Actor..." className="bg-white dark:bg-slate-950 text-xs h-8 rounded-lg"/>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="logAction" className="text-[9px] uppercase font-bold text-slate-500">
                              Action Type
                            </Label>
                            <Input id="logAction" type="text" value={logSearchAction} onChange={(e: any) => setLogSearchAction(e.target.value)} placeholder="e.g. Approved, Rejected..." className="bg-white dark:bg-slate-950 text-xs h-8 rounded-lg"/>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="logSeverity" className="text-[9px] uppercase font-bold text-slate-500">
                              Severity
                            </Label>
                            <select id="logSeverity" value={logSearchSeverity} onChange={(e: any) => setLogSearchSeverity(e.target.value)} className="w-full bg-white dark:bg-slate-950 text-xs h-8 rounded-lg border border-slate-200 dark:border-slate-800 px-2 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500">
                              <option value="">All Severities</option>
                              <option value="INFO">INFO</option>
                              <option value="WARNING">WARNING</option>
                              <option value="CRITICAL">CRITICAL</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="logEventType" className="text-[9px] uppercase font-bold text-slate-500">
                              Event Type
                            </Label>
                            <Input id="logEventType" type="text" value={logSearchEventType} onChange={(e: any) => setLogSearchEventType(e.target.value)} placeholder="Search Event..." className="bg-white dark:bg-slate-950 text-xs h-8 rounded-lg"/>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="logDateFrom" className="text-[9px] uppercase font-bold text-slate-500">
                              From Date
                            </Label>
                            <Input id="logDateFrom" type="date" value={logDateFrom} onChange={(e: any) => setLogDateFrom(e.target.value)} className="bg-white dark:bg-slate-950 text-xs h-8 rounded-lg"/>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="logDateTo" className="text-[9px] uppercase font-bold text-slate-500">
                              To Date
                            </Label>
                            <Input id="logDateTo" type="date" value={logDateTo} onChange={(e: any) => setLogDateTo(e.target.value)} className="bg-white dark:bg-slate-950 text-xs h-8 rounded-lg"/>
                          </div>
                        </div>
      
                        {/* Actions Area: Export Logs & Reset Filters */}
                        <div className="flex justify-between items-center mt-2">
                          <div>
                            <Button onClick={exportAuditLogsToExcel} variant="outline" size="sm" className="text-[11px] h-7 px-3 border border-blue-200 dark:border-blue-900 bg-blue-50/20 hover:bg-blue-100/30 text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1.5" disabled={filteredAuditLogs.length === 0}>
                              <Download className="h-3.5 w-3.5"/>
                              Export Logs to Excel
                            </Button>
                          </div>
      
                          {(logSearchActor ||
              logSearchQuery ||
              logSearchAction ||
              logSearchSeverity ||
              logSearchEventType ||
              logDateFrom ||
              logDateTo) && (<div className="flex justify-end">
                                <Button onClick={() => {
                  setLogSearchActor("");
                  setLogSearchQuery("");
                  setLogSearchAction("");
                  setLogSearchSeverity("");
                  setLogSearchEventType("");
                  setLogDateFrom("");
                  setLogDateTo("");
              }} variant="outline" size="sm" className="text-[11px] h-7 px-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-955 font-semibold">
                                  Reset Logs Filters
                                </Button>
                              </div>)}
                        </div>
      
                        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-x-auto w-full">
                          <Table className="text-xs w-full min-w-full">
                            <TableHeader className="bg-slate-100 dark:bg-slate-800 w-full">
                              <TableRow className="border-b border-slate-200 dark:border-slate-900">
                                <TableHead className="text-slate-600 dark:text-white font-bold px-4 py-3 w-40 whitespace-nowrap">
                                  Timestamp
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-white font-bold px-4 py-3 w-28 whitespace-nowrap">
                                  Severity
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-white font-bold px-4 py-3 w-40 whitespace-nowrap">
                                  Event Type
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-white font-bold px-4 py-3 w-36 whitespace-nowrap">
                                  Actor
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-white font-bold px-4 py-3 whitespace-nowrap">
                                  Target Candidate
                                </TableHead>
                                <TableHead className="text-slate-600 dark:text-white font-bold px-4 py-3 whitespace-nowrap">
                                  Action Recorded
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody className="divide-y divide-slate-200 dark:divide-slate-900 font-medium">
                              {filteredAuditLogs.length === 0 ? (<TableRow>
                                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                    No matching activity logs found.
                                  </TableCell>
                                </TableRow>) : (filteredAuditLogs.slice(0, visibleAuditLogsCount).map((log: any) => (<TableRow key={log.id} className="border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                                    <TableCell className="px-4 py-2.5 text-slate-400 dark:text-slate-500 font-mono whitespace-nowrap">
                                      {formatTimestampDDMMYYYY(log.timestamp)}
                                    </TableCell>
                                    <TableCell className="px-4 py-2.5 whitespace-nowrap">
                                      {(() => {
                  const sev = (log.severity || "INFO").toUpperCase();
                  let badgeClass = "bg-slate-100 text-slate-800 dark:bg-slate-900/60 dark:text-slate-300 border-slate-250 dark:border-slate-800";
                  if (sev === "WARNING") {
                      badgeClass = "bg-amber-50 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200 dark:border-amber-900/30";
                  }
                  else if (sev === "CRITICAL") {
                      badgeClass = "bg-rose-50 text-rose-800 dark:bg-rose-950/20 dark:text-rose-400 border-rose-200 dark:border-rose-900/30";
                  }
                  return (<span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}`}>
                                            {sev}
                                          </span>);
              })()}
                                    </TableCell>
                                    <TableCell className="px-4 py-2.5 font-mono text-[10.5px] text-slate-650 dark:text-slate-400 font-bold whitespace-nowrap">
                                      {log.event_type || "GENERAL"}
                                    </TableCell>
                                    <TableCell className="px-4 py-2.5 font-bold text-slate-900 dark:text-white/50 whitespace-nowrap">
                                      {log.admin_id}
                                    </TableCell>
                                    <TableCell className="px-4 py-2.5 text-slate-800 dark:text-slate-300">
                                      {log.student_id ? (<>
                                          <div>{log.name_with_initials}</div>
                                          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                                            {log.index_no} | {log.email}
                                          </div>
                                        </>) : (<span className="text-slate-400 dark:text-slate-500 italic">
                                          System Event
                                        </span>)}
                                    </TableCell>
                                    <TableCell className="px-4 py-2.5 text-slate-600 dark:text-slate-400 font-semibold max-w-md break-words whitespace-normal">
                                      <div>{log.action_taken}</div>
                                      {log.metadata && Object.keys(log.metadata).length > 0 && (<details className="mt-1 text-[10.5px] group">
                                          <summary className="text-blue-500 hover:text-blue-600 dark:text-blue-450 dark:hover:text-blue-400 cursor-pointer font-bold select-none outline-none">
                                            <span className="group-open:hidden">View Metadata (+)</span>
                                            <span className="hidden group-open:inline">Hide Metadata (-)</span>
                                          </summary>
                                          <pre className="mt-1.5 p-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-900 rounded-lg font-mono text-[10px] overflow-x-auto text-slate-700 dark:text-slate-350 max-w-full">
                                            {JSON.stringify(log.metadata, null, 2)}
                                          </pre>
                                        </details>)}
                                    </TableCell>
                                  </TableRow>)))}
                            </TableBody>
                          </Table>
                        </div>
                        <InfiniteScrollSentinel onLoadMore={() => setVisibleAuditLogsCount((prev: any) => prev + 50)} hasMore={visibleAuditLogsCount < filteredAuditLogs.length} currentCount={visibleAuditLogsCount} totalCount={filteredAuditLogs.length}/>
                      </CardContent>
                    </Card>
    </>
  );
}
