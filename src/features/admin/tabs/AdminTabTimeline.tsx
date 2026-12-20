// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: timeline
"use client";

import { demoFetch as fetch } from "@/demo";
import React from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export interface AdminTabTimelineProps {
  activeConvocationYear: string;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  closeDate: string;
  handleSaveStaffTimeline: any;
  handleSaveTimeline: any;
  handleTransitionActiveSession: any;
  isManuallyClosed: boolean;
  isStaffManuallyClosed: boolean;
  loading: boolean;
  openDate: string;
  setCloseDate: React.Dispatch<React.SetStateAction<string>>;
  setIsManuallyClosed: React.Dispatch<React.SetStateAction<boolean>>;
  setIsStaffManuallyClosed: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setOpenDate: React.Dispatch<React.SetStateAction<string>>;
  setStaffCloseDate: React.Dispatch<React.SetStateAction<string>>;
  setStaffOpenDate: React.Dispatch<React.SetStateAction<string>>;
  setStaffTimelineConfig: any;
  setTimelineConfig: any;
  setTransitionYear: React.Dispatch<React.SetStateAction<string>>;
  staffCloseDate: string;
  staffOpenDate: string;
  staffTimelineConfig: any;
  timelineConfig: any;
  transitionYear: string;
  triggerAlert: any;
  yearOptions: any;
}

export function AdminTabTimeline({
  activeConvocationYear,
  activeTab,
  closeDate,
  handleSaveStaffTimeline,
  handleSaveTimeline,
  handleTransitionActiveSession,
  isManuallyClosed,
  isStaffManuallyClosed,
  loading,
  openDate,
  setCloseDate,
  setIsManuallyClosed,
  setIsStaffManuallyClosed,
  setLoading,
  setOpenDate,
  setStaffCloseDate,
  setStaffOpenDate,
  setStaffTimelineConfig,
  setTimelineConfig,
  setTransitionYear,
  staffCloseDate,
  staffOpenDate,
  staffTimelineConfig,
  timelineConfig,
  transitionYear,
  triggerAlert,
  yearOptions,
}: AdminTabTimelineProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Active Session Transition */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-500"/>
                          <span>Active Convocation Year:</span>
                          <span className="bg-blue-600/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded text-sm font-black">
                            {activeConvocationYear}
                          </span>
                          <InfoTooltip content="Defines the active convocation cohort. Transitioning to a new year archives the current session and prepares the registry for the next batch."/>
                        </CardTitle>
                        <CardDescription className="text-[11px] text-slate-500">
                          Staff can transition the active convocation to a new
                          academic year to start a new graduation process, archiving
                          the previous cohort.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleTransitionActiveSession} className="space-y-4">
                          <div className="max-w-xs space-y-1.5">
                            <Label htmlFor="transitionYear" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                              New Convocation Year
                            </Label>
                            <div className="flex gap-2">
                              <select id="transitionYear" required value={transitionYear} onChange={(e: any) => setTransitionYear(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-9 flex-1 font-bold">
                                <option value="">Select Year</option>
                                {yearOptions.map((y: any) => (<option key={y} value={y}>
                                    {y}
                                  </option>))}
                              </select>
                              <Button type="submit" disabled={loading || !transitionYear} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4 shadow shrink-0">
                                {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : ("Set Active Year")}
                              </Button>
                            </div>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
      
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                          <span>Student Registration Access Timeline</span>
                          <InfoTooltip content="Specifies the registration start and end date/time. Students cannot log in if the portal is closed or outside this window."/>
                        </CardTitle>
                        <CardDescription className="text-[11px] text-slate-500">
                          Configure global calendar and clock datetime bounds for
                          student access.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <form onSubmit={handleSaveTimeline} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label htmlFor="openDate" className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">
                                Portal Open Date & Time
                              </Label>
                              <div className="relative">
                                <Input id="openDate" type="datetime-local" value={openDate} onChange={(e: any) => setOpenDate(e.target.value)} required className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-500 rounded-xl pl-10 text-xs h-11"/>
                                <Calendar className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 dark:text-slate-600"/>
                              </div>
                            </div>
      
                            <div className="space-y-2">
                              <Label htmlFor="closeDate" className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">
                                Portal Close Date & Time
                              </Label>
                              <div className="relative">
                                <Input id="closeDate" type="datetime-local" value={closeDate} onChange={(e: any) => setCloseDate(e.target.value)} required className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-500 rounded-xl pl-10 text-xs h-11"/>
                                <Clock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 dark:text-slate-600"/>
                              </div>
                            </div>
                          </div>
      
                          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-6">
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                              Date Window Check:{" "}
                              {timelineConfig &&
              new Date() >= new Date(timelineConfig.open_date) &&
              new Date() <= new Date(timelineConfig.close_date) &&
              !isManuallyClosed ? (<span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                  Active / Open
                                </span>) : (<span className="text-red-600 dark:text-red-400 font-bold">
                                  Inactive / Closed
                                </span>)}
                            </div>
                            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 rounded-xl px-6 text-xs transition">
                              {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : ("Save Student Date Settings")}
                            </Button>
                          </div>
                        </form>
      
                        {/* Emergency Manual Override Portal Open/Close Toggle Button */}
                        <div className="p-4 bg-slate-100 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-950 dark:text-white block">
                              Manual Emergency Toggle
                            </span>
                            <span className="text-[10px] text-slate-500 block leading-tight">
                              Instantly open or lock the portal, bypassing the date
                              schedule settings.
                            </span>
                          </div>
                          <Button type="button" disabled={loading} onClick={async () => {
              const nextState = !isManuallyClosed;
              setIsManuallyClosed(nextState);
              setLoading(true);
              try {
                  const res = await fetch("/api/timeline", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                          toggle_only: true,
                          is_manually_closed: nextState,
                      }),
                  });
                  if (res.ok) {
                      const json = await res.json();
                      setTimelineConfig(json.data);
                      triggerAlert(true, nextState
                          ? "Emergency override active: Portal manual close triggered."
                          : "Override disabled: Resumed standard date timeline schedule.");
                  }
              }
              catch {
                  triggerAlert(false, "Override toggling connection error.");
              }
              finally {
                  setLoading(false);
              }
          }} className={`font-bold text-xs h-10 px-5 rounded-xl transition ${isManuallyClosed
              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow shadow-emerald-500/20"
              : "bg-red-600 hover:bg-red-700 text-white shadow shadow-red-500/20"}`}>
                            {isManuallyClosed
              ? "Emergency Student Portal Close"
              : "Emergency Student Portal Close"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
      
                    {/* Staff Registration Access Timeline Card */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                        
                          <span>Staff Registration Access Timeline</span>
                          <InfoTooltip content="Specifies the registration start and end date/time for Academic Staff. Staff members cannot access the portal outside this window unless Granted a Timeline Bypass."/>
                        </CardTitle>
                        <CardDescription className="text-[11px] text-slate-500">
                          Configure global calendar and clock datetime bounds for Staff access.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <form onSubmit={handleSaveStaffTimeline} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label htmlFor="staffOpenDate" className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">
                                Staff Portal Open Date & Time
                              </Label>
                              <div className="relative">
                                <Input id="staffOpenDate" type="datetime-local" value={staffOpenDate} onChange={(e: any) => setStaffOpenDate(e.target.value)} required className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:border-indigo-500 rounded-xl pl-10 text-xs h-11"/>
                                <Calendar className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 dark:text-slate-600"/>
                              </div>
                            </div>
      
                            <div className="space-y-2">
                              <Label htmlFor="staffCloseDate" className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">
                                Staff Portal Close Date & Time
                              </Label>
                              <div className="relative">
                                <Input id="staffCloseDate" type="datetime-local" value={staffCloseDate} onChange={(e: any) => setStaffCloseDate(e.target.value)} required className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:border-indigo-500 rounded-xl pl-10 text-xs h-11"/>
                                <Clock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 dark:text-slate-600"/>
                              </div>
                            </div>
                          </div>
      
                          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-6">
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                              Staff Window Check:{" "}
                              {staffTimelineConfig &&
              new Date() >= new Date(staffTimelineConfig.open_date) &&
              new Date() <= new Date(staffTimelineConfig.close_date) &&
              !isStaffManuallyClosed ? (<span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                  Active / Open
                                </span>) : (<span className="text-red-600 dark:text-red-400 font-bold">
                                  Inactive / Closed
                                </span>)}
                            </div>
                            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 rounded-xl px-6 text-xs transition">
                              {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : ("Save Staff Date Settings")}
                            </Button>
                          </div>
                        </form>
      
                        {/* Emergency Manual Override Staff Portal Open/Close Toggle Button */}
                        <div className="p-4 bg-slate-100 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-950 dark:text-white block">
                              Manual Staff Emergency Toggle
                            </span>
                            <span className="text-[10px] text-slate-500 block leading-tight">
                              Instantly open or lock the staff portal, bypassing the date schedule settings.
                            </span>
                          </div>
                          <Button type="button" disabled={loading} onClick={async () => {
              const nextState = !isStaffManuallyClosed;
              setIsStaffManuallyClosed(nextState);
              setLoading(true);
              try {
                  const res = await fetch("/api/timeline/staff", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                          toggle_only: true,
                          is_manually_closed: nextState,
                      }),
                  });
                  if (res.ok) {
                      const json = await res.json();
                      setStaffTimelineConfig(json.data);
                      triggerAlert(true, nextState
                          ? "Emergency override active: Staff portal manual close triggered."
                          : "Override disabled: Resumed standard staff timeline schedule.");
                  }
              }
              catch {
                  triggerAlert(false, "Override toggling connection error.");
              }
              finally {
                  setLoading(false);
              }
          }} className={`font-bold text-xs h-10 px-5 rounded-xl transition ${isStaffManuallyClosed
              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow shadow-emerald-500/20"
              : "bg-red-600 hover:bg-red-700 text-white shadow shadow-red-500/20"}`}>
                            {isStaffManuallyClosed
              ? "Emergency Staff Portal Open"
              : "Emergency Staff Portal Close"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
    </>
  );
}
