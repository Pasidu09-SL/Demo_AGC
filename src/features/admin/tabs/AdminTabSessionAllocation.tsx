// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: session_allocation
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
import { GripVertical } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { Plus } from "lucide-react";
import { ShieldAlert } from "lucide-react";
import { X } from "lucide-react";
import type { ConvocationSession, Degree } from "@/types/database";

export interface AdminTabSessionAllocationProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  convocationSessions: ConvocationSession[];
  degrees: Degree[];
  draggedItem: { sessionNumber: number; index: number } | null;
  formatSessionDate: (isoDate: string) => string;
  formatSessionTime: (time24: string) => string;
  getDegreeDisplayWithShortFaculty: any;
  handleClearAllAllocations: any;
  handleClearSession: any;
  handleClearSessionAllocation: any;
  handleDragEnd: any;
  handleDragOver: any;
  handleDragStart: any;
  handleDrop: any;
  handleMoveDegreeInSession: any;
  handleSaveSessionAllocation: any;
  handleSelectSession: any;
  hasStudents: boolean;
  loading: boolean;
  sessAllocDate: string;
  sessAllocDegreeId: string;
  sessAllocGroup: string;
  sessAllocSession: string;
  sessAllocTime: string;
  setSessAllocDate: React.Dispatch<React.SetStateAction<string>>;
  setSessAllocDegreeId: React.Dispatch<React.SetStateAction<string>>;
  setSessAllocGroup: React.Dispatch<React.SetStateAction<string>>;
  setSessAllocTime: React.Dispatch<React.SetStateAction<string>>;
  setShowEditGroupsModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowEditSessionsModal: React.Dispatch<React.SetStateAction<boolean>>;
}

export function AdminTabSessionAllocation({
  FACULTIES,
  activeTab,
  convocationSessions,
  degrees,
  draggedItem,
  formatSessionDate,
  formatSessionTime,
  getDegreeDisplayWithShortFaculty,
  handleClearAllAllocations,
  handleClearSession,
  handleClearSessionAllocation,
  handleDragEnd,
  handleDragOver,
  handleDragStart,
  handleDrop,
  handleMoveDegreeInSession,
  handleSaveSessionAllocation,
  handleSelectSession,
  hasStudents,
  loading,
  sessAllocDate,
  sessAllocDegreeId,
  sessAllocGroup,
  sessAllocSession,
  sessAllocTime,
  setSessAllocDate,
  setSessAllocDegreeId,
  setSessAllocGroup,
  setSessAllocTime,
  setShowEditGroupsModal,
  setShowEditSessionsModal,
}: AdminTabSessionAllocationProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Onboarding Lock Warning Banner */}
                    {hasStudents && (<div className="bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-455 p-4 rounded-2xl text-xs font-semibold flex items-center gap-3 shadow-sm animate-in fade-in duration-250">
                        <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-455 shrink-0"/>
                        <div>
                          <p className="font-bold text-amber-850 dark:text-amber-400">
                            Onboarding Lock Active
                          </p>
                          <p className="text-[11px] opacity-90 mt-0.5">
                            Session and group configuration changes are locked because
                            candidate records already exist in the registry. You must
                            clear the registry list to modify groups or sessions.
                          </p>
                        </div>
                      </div>)}
      
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-900 rounded-2xl p-5 shadow-sm animate-in fade-in duration-200">
                      <div>
                        <h2 className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                          <span>Session Mapping Control</span>
                          <InfoTooltip content="Configures which faculty/group graduates in which session, specifying the exact date, time, and session number."/>
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Define dates, times, and map student seating groups
                          (faculties/externals) to graduation sessions.
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Button onClick={() => setShowEditGroupsModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5">
                          Edit Groups
                        </Button>
                        <Button onClick={() => setShowEditSessionsModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5">
                          Edit Sessions
                        </Button>
                      </div>
                    </div>
      
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Allocator Form */}
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl lg:col-span-1 shadow-sm">
                        <CardHeader>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <span>Map Group to Session</span>
                            <InfoTooltip content="Assign specific faculties or groups to planned graduation sessions, along with scheduled dates and times."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Select group, session, and configure date & time
                            parameters.
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <form onSubmit={handleSaveSessionAllocation} className="space-y-4">
                            <div className="space-y-1.5">
                              <Label htmlFor="sessAllocGroupSelect" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Graduation Seating Group
                              </Label>
                              <select id="sessAllocGroupSelect" value={sessAllocGroup} onChange={(e: any) => {
              setSessAllocGroup(e.target.value);
              setSessAllocDegreeId("");
          }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2.5 rounded-lg focus:outline-none">
                                <option value="">Select Seating Group</option>
                                {FACULTIES.map((fac: any) => {
              const val = `${fac} (Internal)`;
              const groupDegrees = degrees.filter((d: any) => d.faculty === fac && d.type === "Internal");
              const isFullyAllocated = groupDegrees.length > 0 &&
                  groupDegrees.every((d: any) => d.session_number !== null &&
                      d.session_number !== undefined);
              return (<option key={fac} value={val} disabled={isFullyAllocated}>
                                      {isFullyAllocated ? "✔ " : ""}
                                      {fac}
                                    </option>);
          })}
                                {(() => {
              const val = "All External Degrees";
              const groupDegrees = degrees.filter((d: any) => d.type === "External");
              const isFullyAllocated = groupDegrees.length > 0 &&
                  groupDegrees.every((d: any) => d.session_number !== null &&
                      d.session_number !== undefined);
              return (<option value={val} disabled={isFullyAllocated}>
                                      {isFullyAllocated ? "✔ " : ""}All External
                                      Degrees
                                    </option>);
          })()}
                              </select>
                            </div>
      
                            <div className="space-y-1.5">
                              <Label htmlFor="sessAllocDegreeSelect" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Target Degree
                              </Label>
                              <select id="sessAllocDegreeSelect" value={sessAllocDegreeId} onChange={(e: any) => {
              const degId = e.target.value;
              setSessAllocDegreeId(degId);
              if (degId && degId !== "all") {
                  const selectedDeg = degrees.find((d: any) => String(d.id) === String(degId));
                  if (selectedDeg && selectedDeg.session_number) {
                      handleSelectSession(String(selectedDeg.session_number));
                  }
              }
          }} disabled={!sessAllocGroup} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2.5 rounded-lg focus:outline-none disabled:opacity-50">
                                <option value="">Select Degree</option>
                                {sessAllocGroup && (<option value="all">All Unallocated Degrees</option>)}
                                {sessAllocGroup &&
              degrees
                  .filter((d: any) => {
                  if (sessAllocGroup === "All External Degrees") {
                      return d.type === "External";
                  }
                  else {
                      const facultyName = sessAllocGroup.replace(" (Internal)", "");
                      return (d.faculty === facultyName &&
                          d.type === "Internal");
                  }
              })
                  .map((d: any) => (<option key={d.id} value={d.id}>
                                        {d.session_number ? `✔ ` : ""}
                                        {d.name_en}
                                      </option>))}
                              </select>
                            </div>
      
                            <div className="space-y-1.5">
                              <Label htmlFor="sessAllocSessionSelect" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Target Session
                              </Label>
                              <select id="sessAllocSessionSelect" value={sessAllocSession} onChange={(e: any) => handleSelectSession(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2.5 rounded-lg focus:outline-none">
                                <option value="">Select Session</option>
                                {convocationSessions.length > 0
              ? convocationSessions.map((s: any) => (<option key={s.id || s.session_number} value={String(s.session_number)}>
                                      {s.session_name ||
                      `Session ${s.session_number}`}
                                    </option>))
              : [1, 2, 3, 4].map((sessNum: any) => (<option key={sessNum} value={String(sessNum)}>
                                      Session {sessNum}
                                    </option>))}
                              </select>
                            </div>
      
                            <div className="space-y-1.5">
                              <Label htmlFor="sessAllocDateInput" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Session Date
                                {sessAllocDate && (<span className="ml-2 text-blue-600 dark:text-blue-400 normal-case font-semibold">
                                    — {formatSessionDate(sessAllocDate)}
                                  </span>)}
                              </Label>
                              <Input id="sessAllocDateInput" type="date" value={sessAllocDate} onChange={(e: any) => setSessAllocDate(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 px-3 focus:outline-none"/>
                            </div>
      
                            <div className="space-y-1.5">
                              <Label htmlFor="sessAllocTimeInput" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Session Time
                                {sessAllocTime && (<span className="ml-2 text-blue-600 dark:text-blue-400 normal-case font-semibold">
                                    — {formatSessionTime(sessAllocTime)}
                                  </span>)}
                              </Label>
                              <Input id="sessAllocTimeInput" type="time" value={sessAllocTime} onChange={(e: any) => setSessAllocTime(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 px-3 focus:outline-none"/>
                            </div>
      
                            <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg mt-2 flex items-center justify-center gap-1.5 shadow">
                              {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : (<Plus className="h-4 w-4"/>)}
                              Save Mapping
                            </Button>
                          </form>
                        </CardContent>
                      </Card>
      
                      {/* Session Slots Overview */}
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl lg:col-span-2 shadow-sm">
                        <CardHeader className="flex flex-row items-start justify-between gap-4">
                          <div>
                            <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                              <span>Graduation Session Slots</span>
                              <InfoTooltip content="A summary view of all graduation sessions and their assigned faculty/degree groups."/>
                            </CardTitle>
                            <CardDescription className="text-[11px] text-slate-500">
                              Overview of graduation sessions and mapped faculties.
                            </CardDescription>
                          </div>
                          {convocationSessions.some((s: any) => s.allocatedDegrees && s.allocatedDegrees.length > 0) && (<button type="button" onClick={handleClearAllAllocations} disabled={loading} className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold rounded-lg bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 hover:bg-red-100 dark:hover:bg-red-955/40 transition disabled:opacity-50" title="Clear all session allocations">
                                <X className="h-3 w-3"/>
                                Clear All Allocations
                              </button>)}
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {convocationSessions.length === 0 ? (<div className="text-center py-8 text-xs text-slate-400 dark:text-slate-600 font-semibold italic">
                              No sessions configured in Faculty & Session Management.
                            </div>) : (convocationSessions.map((session: any) => {
              const hasDegrees = session.allocatedDegrees &&
                  session.allocatedDegrees.length > 0;
              return (<div key={session.id} className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-900 flex flex-col gap-3.5 shadow-sm animate-in fade-in duration-200">
                                  {/* Session Header & Date/Time Badge Cards */}
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                                        {session.session_name ||
                      `Session ${session.session_number}`}
                                      </span>
                                      {hasDegrees && (<button type="button" onClick={() => handleClearSession(session.session_number)} disabled={loading} className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold rounded-lg bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 hover:bg-red-100 dark:hover:bg-red-955/40 transition disabled:opacity-50" title={`Clear all allocations for Session ${session.session_number}`}>
                                          <X className="h-3 w-3"/>
                                          Clear Session
                                        </button>)}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                                        Date: {session.session_date
                      ? formatSessionDate(session.session_date)
                      : "Not configured"}
                                      </span>
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                                        Time: {session.session_time
                      ? formatSessionTime(session.session_time)
                      : "Not configured"}
                                      </span>
                                    </div>
                                  </div>
      
                                  {/* Session Degrees list full-width with responsive grid */}
                                  <div className="border-t border-slate-100 dark:border-slate-900 pt-3.5">
                                    {!hasDegrees ? (<span className="text-xs text-slate-400 dark:text-slate-600 font-semibold italic flex items-center">
                                        No degrees allocated
                                      </span>) : (<div className="flex flex-col gap-2">
                                        {session.allocatedDegrees.map((deg: any, degIdx: number) => {
                          const isItemDragged = draggedItem?.sessionNumber === session.session_number && draggedItem?.index === degIdx;
                          return (<div key={deg.id} draggable={!loading} onDragStart={(e: any) => handleDragStart(e, session.session_number, degIdx)} onDragOver={handleDragOver} onDragEnd={handleDragEnd} onDrop={(e: any) => handleDrop(e, session, degIdx)} className={`px-3 py-2 bg-slate-50 dark:bg-slate-900/40 border rounded-xl flex items-center justify-between gap-3 text-xs transition duration-150 ${isItemDragged ? "opacity-40 border-dashed border-blue-500" : "border-slate-200 dark:border-slate-800"}`}>
                                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                                <div className="cursor-grab active:cursor-grabbing text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 shrink-0">
                                                  <GripVertical className="h-4 w-4"/>
                                                </div>
                                                <span className="font-bold text-slate-700 dark:text-slate-300 leading-snug truncate">
                                                  {getDegreeDisplayWithShortFaculty(deg)}
                                                </span>
                                              </div>
                                              <div className="flex items-center gap-1 shrink-0">
                                                <button type="button" onClick={() => handleMoveDegreeInSession(session, deg, 'up')} disabled={degIdx === 0 || loading} className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 disabled:opacity-30 transition" title="Move Up">
                                                  <ChevronUp className="h-3.5 w-3.5"/>
                                                </button>
                                                <button type="button" onClick={() => handleMoveDegreeInSession(session, deg, 'down')} disabled={degIdx === session.allocatedDegrees.length - 1 || loading} className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 disabled:opacity-30 transition" title="Move Down">
                                                  <ChevronDown className="h-3.5 w-3.5"/>
                                                </button>
                                                <button type="button" onClick={() => handleClearSessionAllocation(deg.id, undefined, deg.name_en)} className="p-1 hover:bg-red-50 dark:hover:bg-red-955/20 text-red-500 hover:text-red-750 dark:text-red-400 dark:hover:text-red-300 rounded-lg transition" title={`Clear allocation for ${deg.name_en}`}>
                                                  <X className="h-3.5 w-3.5"/>
                                                </button>
                                              </div>
                                            </div>);
                      })}
                                      </div>)}
                                  </div>
                                </div>);
          }))}
                        </CardContent>
                      </Card>
                    </div>
                  </div>
    </>
  );
}
