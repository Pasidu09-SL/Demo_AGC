// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: statistics
"use client";

import React from "react";
import { Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";
import { FileText } from "lucide-react";
import { GraduationCap } from "lucide-react";
import { Info } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Layers } from "lucide-react";
import { RefreshCw } from "lucide-react";
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";
import { UserCheck } from "lucide-react";
import { Users } from "lucide-react";
import { XCircle } from "lucide-react";
import type { Degree } from "@/types/database";

export interface AdminTabStatisticsProps {
  FACULTIES: any;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  availableStaffSessions: any;
  degrees: Degree[];
  filteredStaffStats: any;
  filteredStats: any;
  isStatsSpinning: boolean;
  loadStatsStaff: any;
  loadStatsStudents: any;
  setIsStatsSpinning: React.Dispatch<React.SetStateAction<boolean>>;
  setStatsAttendanceFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsClassFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsDegreeFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsDegreeSortOrder: React.Dispatch<React.SetStateAction<"DEFAULT" | "FACULTY" | "DESC" | "ASC">>;
  setStatsFacultyFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsGenderFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsStaffProcessionFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsStaffSessionFilter: React.Dispatch<React.SetStateAction<string>>;
  setStatsSubTab: React.Dispatch<React.SetStateAction<"academic" | "staff">>;
  setStatsYear: React.Dispatch<React.SetStateAction<string>>;
  sortedDegreeCounts: any;
  statsAttendanceFilter: string;
  statsClassFilter: string;
  statsDegreeFilter: string;
  statsDegreeSortOrder: "DEFAULT" | "FACULTY" | "DESC" | "ASC";
  statsFacultyFilter: string;
  statsGenderFilter: string;
  statsLoading: boolean;
  statsStaffLoading: boolean;
  statsStaffProcessionFilter: string;
  statsStaffSessionFilter: string;
  statsSubTab: "academic" | "staff";
  statsYear: string;
  yearOptions: any;
}

export function AdminTabStatistics({
  FACULTIES,
  activeTab,
  availableStaffSessions,
  degrees,
  filteredStaffStats,
  filteredStats,
  isStatsSpinning,
  loadStatsStaff,
  loadStatsStudents,
  setIsStatsSpinning,
  setStatsAttendanceFilter,
  setStatsClassFilter,
  setStatsDegreeFilter,
  setStatsDegreeSortOrder,
  setStatsFacultyFilter,
  setStatsGenderFilter,
  setStatsStaffProcessionFilter,
  setStatsStaffSessionFilter,
  setStatsSubTab,
  setStatsYear,
  sortedDegreeCounts,
  statsAttendanceFilter,
  statsClassFilter,
  statsDegreeFilter,
  statsDegreeSortOrder,
  statsFacultyFilter,
  statsGenderFilter,
  statsLoading,
  statsStaffLoading,
  statsStaffProcessionFilter,
  statsStaffSessionFilter,
  statsSubTab,
  statsYear,
  yearOptions,
}: AdminTabStatisticsProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Header and sub-tab selector */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/50 gap-4">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-2">
                            <span>Cohort Statistics Dashboard</span>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500 mt-1">
                            {statsSubTab === "academic"
              ? "Graduand cohort academic statistics, honors distribution, and degree demographics."
              : "Academic staff participation turnout, procession breakdown, and faculty cloak allocations."}
                          </CardDescription>
                        </div>
      
                        <div className="flex flex-wrap items-center gap-3">
                          {/* Sub-Tab Navigation Switcher */}
                          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                            <button type="button" onClick={() => setStatsSubTab("academic")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${statsSubTab === "academic"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/60 dark:border-slate-800"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`}>
                              <GraduationCap className="h-4 w-4 text-blue-500"/>
                              <span>Academic Statistics</span>
                            </button>
      
                            <button type="button" onClick={() => setStatsSubTab("staff")} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${statsSubTab === "staff"
              ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/60 dark:border-slate-800"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`}>
                              <Users className="h-4 w-4 text-indigo-500"/>
                              <span>Academic Staff Statistics</span>
                            </button>
                          </div>
      
                          <Button onClick={async () => {
              setIsStatsSpinning(true);
              await Promise.all([loadStatsStudents(true), loadStatsStaff(true)]);
              setTimeout(() => setIsStatsSpinning(false), 600);
          }} variant="outline" size="icon" disabled={statsLoading || statsStaffLoading || isStatsSpinning} className="h-8 w-8 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-xl shrink-0 transition-all active:scale-90" title="Reload statistics data">
                            <RefreshCw className={`h-3.5 w-3.5 ${statsLoading || statsStaffLoading || isStatsSpinning ? 'animate-spin' : ''}`}/>
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        {/* Filters Row Container */}
                        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                          {statsSubTab === "academic" ? (
          /* Graduand Academic Filters Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                              {/* Graduation Year */}
                              <div className="space-y-1">
                                <Label htmlFor="statsYearSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Graduation Year
                                </Label>
                                <select id="statsYearSelect" value={statsYear} onChange={(e: any) => setStatsYear(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  {yearOptions.map((y: any) => (<option key={y} value={y}>
                                      {y}
                                    </option>))}
                                </select>
                              </div>
      
                              {/* Faculty filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsFacultySelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Faculty
                                </Label>
                                <select id="statsFacultySelect" value={statsFacultyFilter} onChange={(e: any) => {
                  setStatsFacultyFilter(e.target.value);
                  setStatsDegreeFilter("");
              }} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Faculties</option>
                                  {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                      {f}
                                    </option>))}
                                </select>
                              </div>
      
                              {/* Degree filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsDegreeSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Degree
                                </Label>
                                <select id="statsDegreeSelect" value={statsDegreeFilter} onChange={(e: any) => setStatsDegreeFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Degrees</option>
                                  {degrees
                  .filter((d: any) => !statsFacultyFilter || d.faculty === statsFacultyFilter)
                  .map((d: any) => (<option key={d.id} value={d.id}>
                                        {d.name_en}
                                      </option>))}
                                </select>
                              </div>
      
                              {/* Attendance Filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsAttendanceSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Attendance
                                </Label>
                                <select id="statsAttendanceSelect" value={statsAttendanceFilter} onChange={(e: any) => setStatsAttendanceFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Statuses</option>
                                  <option value="true">Attending</option>
                                  <option value="false">In Absentia</option>
                                  <option value="postponed">Postponed</option>
                                  <option value="null">No Response</option>
                                </select>
                              </div>
      
                              {/* Honors / Class Filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsClassSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Honors / Class
                                </Label>
                                <select id="statsClassSelect" value={statsClassFilter} onChange={(e: any) => setStatsClassFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Classes</option>
                                  <option value="First Class">First Class</option>
                                  <option value="Second Class (Upper Division)">Second Class (Upper Division)</option>
                                  <option value="Second Class (Lower Division)">Second Class (Lower Division)</option>
                                  <option value="Merit">Merit</option>
                                  <option value="Pass">Pass</option>
                                </select>
                              </div>
                            </div>) : (
          /* Academic Staff Filters Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                              {/* Graduation Year */}
                              <div className="space-y-1">
                                <Label htmlFor="statsStaffYearSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Graduation Year
                                </Label>
                                <select id="statsStaffYearSelect" value={statsYear} onChange={(e: any) => setStatsYear(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  {yearOptions.map((y: any) => (<option key={y} value={y}>
                                      {y}
                                    </option>))}
                                </select>
                              </div>
      
                              {/* Faculty / Entity Filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsStaffFacultySelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Faculty / Entity
                                </Label>
                                <select id="statsStaffFacultySelect" value={statsFacultyFilter} onChange={(e: any) => setStatsFacultyFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Faculties / Entities</option>
                                  {FACULTIES.map((f: any) => (<option key={f} value={f}>
                                      {f}
                                    </option>))}
                                </select>
                              </div>
      
                              {/* Procession Filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsStaffProcSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Procession
                                </Label>
                                <select id="statsStaffProcSelect" value={statsStaffProcessionFilter} onChange={(e: any) => setStatsStaffProcessionFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Processions</option>
                                  {filteredStaffStats.processionCounts.map((p: any) => (<option key={p.label} value={p.label}>
                                      {p.label}
                                    </option>))}
                                </select>
                              </div>
      
                              {/* Session Filter */}
                              <div className="space-y-1">
                                <Label htmlFor="statsStaffSessionSelect" className="text-[9px] uppercase font-bold text-slate-500">
                                  Session
                                </Label>
                                <select id="statsStaffSessionSelect" value={statsStaffSessionFilter} onChange={(e: any) => setStatsStaffSessionFilter(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold">
                                  <option value="">All Sessions</option>
                                  {availableStaffSessions.map((sNum: any) => (<option key={sNum} value={String(sNum)}>
                                      Session {sNum}
                                    </option>))}
                                </select>
                              </div>
                            </div>)}
      
                          {/* Reset filters button */}
                          {((statsSubTab === "academic" && (statsFacultyFilter || statsDegreeFilter || statsAttendanceFilter || statsClassFilter || statsGenderFilter)) ||
              (statsSubTab === "staff" && (statsFacultyFilter || statsStaffProcessionFilter || statsStaffSessionFilter))) && (<div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex justify-end">
                              <Button onClick={() => {
                  setStatsFacultyFilter("");
                  setStatsDegreeFilter("");
                  setStatsAttendanceFilter("");
                  setStatsClassFilter("");
                  setStatsGenderFilter("");
                  setStatsStaffProcessionFilter("");
                  setStatsStaffSessionFilter("");
              }} variant="outline" size="sm" className="text-[11px] h-7 px-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold rounded-lg">
                                Reset Filters
                              </Button>
                            </div>)}
                        </div>
                      </CardContent>
                    </Card>
      
                    {/* PART 1: GRADUAND ACADEMIC STATISTICS */}
                    {statsSubTab === "academic" && (<div className="space-y-6">
                        {/* Stats Overview Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          {/* Total Students Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-blue-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-blue-600/10 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                              <GraduationCap className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Total Students</div>
                              <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{filteredStats.totalCount}</div>
                            </div>
                          </Card>
      
                          {/* Unique Degrees Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-purple-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-purple-600/10 dark:bg-purple-600/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold shrink-0">
                              <FileText className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Offering / Unique Degrees</div>
                              <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                                {filteredStats.offeringDegreesCount} <span className="text-base font-bold text-slate-400 dark:text-slate-500">/ {filteredStats.degreeCounts.length}</span>
                              </div>
                            </div>
                          </Card>
      
                          {/* Seating Attendance Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-emerald-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-emerald-600/10 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                              <UserCheck className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Attending vs Absentia</div>
                              <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">
                                {filteredStats.attendanceCounts.find((x: any) => x.name === "Attending")?.count || 0} Att. / {filteredStats.attendanceCounts.find((x: any) => x.name === "In Absentia")?.count || 0} Abs.
                              </div>
                            </div>
                          </Card>
      
                          {/* Average GPA Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-amber-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-amber-600/10 dark:bg-amber-600/20 text-amber-650 dark:text-amber-455 flex items-center justify-center font-bold">
                              <Info className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Average GPA</div>
                              <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                                {filteredStats.avgGpa}
                              </div>
                              {filteredStats.gpaCount > 0 && (<div className="text-[9px] text-slate-500 mt-0.5">
                                  Max: {filteredStats.maxGpa} | Min: {filteredStats.minGpa}
                                </div>)}
                            </div>
                          </Card>
                        </div>
      
                        {/* Two Column Grid for Demographics */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Class Honors Breakdown */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                            <CardHeader>
                              <CardTitle className="text-sm font-bold text-slate-955 dark:text-white">Class Honors Distribution</CardTitle>
                              <CardDescription className="text-[11px] text-slate-500">Graduation classes performance breakdown.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {filteredStats.classCounts.map(({ name, count, pct }: any) => (<div key={name} className="space-y-1">
                                  <div className="flex justify-between text-xs font-semibold">
                                    <span className="text-slate-700 dark:text-slate-300">{name}</span>
                                    <span className="text-slate-955 dark:text-white">{count} ({pct.toFixed(1)}%)</span>
                                  </div>
                                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${name === "First Class"
                      ? "bg-amber-500"
                      : name.includes("Upper")
                          ? "bg-blue-600"
                          : name.includes("Lower")
                              ? "bg-indigo-500"
                              : name === "Merit"
                                  ? "bg-purple-500"
                                  : "bg-slate-400"}`} style={{ width: `${pct}%` }}/>
                                  </div>
                                </div>))}
                            </CardContent>
                          </Card>
      
                          {/* Gender Distribution */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                              <div>
                                <CardTitle className="text-sm font-bold text-slate-950 dark:text-white">Gender Distribution</CardTitle>
                                <CardDescription className="text-[11px] text-slate-500">Extracted dynamically from student titles and Sri Lankan NIC rules.</CardDescription>
                              </div>
                              {/* Local Gender Filter */}
                              <div>
                                <select value={statsGenderFilter} onChange={(e: any) => setStatsGenderFilter(e.target.value)} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-[10px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded focus:outline-none h-6 font-bold">
                                  <option value="">All Genders</option>
                                  <option value="Male">Male</option>
                                  <option value="Female">Female</option>
                                  <option value="Unknown">Unknown</option>
                                </select>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {filteredStats.genderCounts.map(({ name, count, pct }: any) => (<div key={name} className="space-y-1">
                                  <div className="flex justify-between text-xs font-semibold">
                                    <span className="text-slate-700 dark:text-slate-300">{name}</span>
                                    <span className="text-slate-955 dark:text-white">{count} ({pct.toFixed(1)}%)</span>
                                  </div>
                                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${name === "Male"
                      ? "bg-sky-500"
                      : name === "Female"
                          ? "bg-pink-500"
                          : "bg-slate-400"}`} style={{ width: `${pct}%` }}/>
                                  </div>
                                </div>))}
                            </CardContent>
                          </Card>
                        </div>
      
                        {/* Faculty Breakdown Table */}
                        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                          <CardHeader>
                            <CardTitle className="text-sm font-bold text-slate-955 dark:text-white">Faculty Breakdown</CardTitle>
                            <CardDescription className="text-[11px] text-slate-500 dark:text-slate-400">Student enrollment distribution across faculties.</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto">
                              <Table className="text-xs">
                                <TableHeader className="bg-slate-100/80 dark:bg-slate-800">
                                  <TableRow className="border-b border-slate-200 dark:border-slate-800">
                                    <TableHead className="font-bold text-slate-700 dark:text-slate-200">Faculty Name</TableHead>
                                    <TableHead className="w-24 text-right font-bold text-slate-700 dark:text-slate-200">Students</TableHead>
                                    <TableHead className="w-48 text-center font-bold text-slate-700 dark:text-slate-200">M/F Distribution</TableHead>
                                    <TableHead className="w-28 text-right font-bold text-slate-700 dark:text-slate-200">Percentage</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {filteredStats.facultyCounts.length === 0 ? (<TableRow>
                                      <TableCell colSpan={4} className="text-center py-4 text-slate-400 dark:text-slate-500 italic">No faculty data available</TableCell>
                                    </TableRow>) : (filteredStats.facultyCounts
                  .sort((a: any, b: any) => b.count - a.count)
                  .map(({ name, count, male, female, pct }: any) => {
                  const malePct = count > 0 ? (male / count) * 100 : 0;
                  const femalePct = count > 0 ? (female / count) * 100 : 0;
                  return (<TableRow key={name} className="border-b border-slate-200 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                                            <TableCell className="font-bold text-slate-900 dark:text-white py-3">{name}</TableCell>
                                            <TableCell className="text-right font-bold text-slate-900 dark:text-white py-3">{count}</TableCell>
                                            <TableCell className="py-2">
                                              <div className="flex flex-col gap-1 max-w-[180px] mx-auto">
                                                <div className="flex justify-between text-[9px] font-bold">
                                                  <span className="text-sky-600 dark:text-sky-400">M: {male} ({malePct.toFixed(1)}%)</span>
                                                  <span className="text-pink-600 dark:text-pink-400">F: {female} ({femalePct.toFixed(1)}%)</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full flex overflow-hidden">
                                                  <div className="bg-sky-500 h-full" style={{ width: `${malePct}%` }}/>
                                                  <div className="bg-pink-500 h-full" style={{ width: `${femalePct}%` }}/>
                                                </div>
                                              </div>
                                            </TableCell>
                                            <TableCell className="text-right py-3">
                                              <div className="flex items-center justify-end gap-2">
                                                <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{pct.toFixed(1)}%</span>
                                                <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                  <div className="h-full bg-blue-600 dark:bg-blue-500 rounded-full" style={{ width: `${pct}%` }}/>
                                                </div>
                                              </div>
                                            </TableCell>
                                          </TableRow>);
              }))}
                                </TableBody>
                              </Table>
                            </div>
                          </CardContent>
                        </Card>
      
                        {/* Degree Demographics Card */}
                        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <CardTitle className="text-sm font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                                <span>Degree Demographics</span>
                                <InfoTooltip content="Displays the breakdown of students, including male and female counts, enrolled under each degree program."/>
                              </CardTitle>
                              <CardDescription className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {statsFacultyFilter
                  ? `Cohort gender distribution for ${statsFacultyFilter} degrees.`
                  : "Cohort gender distribution for all available degrees."}
                              </CardDescription>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Label htmlFor="statsDegreeSortSelect" className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                Sort By:
                              </Label>
                              <select id="statsDegreeSortSelect" value={statsDegreeSortOrder} onChange={(e: any) => setStatsDegreeSortOrder(e.target.value as any)} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-2.5 py-1 rounded-lg focus:outline-none h-8 font-bold cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition">
                                <option value="DEFAULT">Default Order</option>
                                <option value="DESC">Students (High to Low)</option>
                                <option value="ASC">Students (Low to High)</option>
                                <option value="FACULTY">Faculty & Degree No</option>
                              </select>
                            </div>
                          </CardHeader>
                          <CardContent className="px-4 pb-4">
                            <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-x-auto overflow-y-auto max-h-[600px]">
                              <Table className="text-xs">
                                <TableHeader className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10 shadow-sm">
                                  <TableRow className="border-b border-slate-200 dark:border-slate-700">
                                    <TableHead className="font-bold text-slate-700 dark:text-slate-200">Degree Name</TableHead>
                                    <TableHead className="w-56 font-bold text-slate-700 dark:text-slate-200">Degree No & Faculty</TableHead>
                                    <TableHead className="w-24 text-right font-bold text-slate-700 dark:text-slate-200">Students</TableHead>
                                    <TableHead className="w-48 text-center font-bold text-slate-700 dark:text-slate-200">M/F Distribution</TableHead>
                                    <TableHead className="w-28 text-right font-bold text-slate-700 dark:text-slate-200">Percentage</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                                  {sortedDegreeCounts.length === 0 ? (<TableRow>
                                      <TableCell colSpan={5} className="text-center py-6 text-slate-400 dark:text-slate-500 italic">
                                        No degrees registered.
                                      </TableCell>
                                    </TableRow>) : (sortedDegreeCounts.map(({ id, name, code, degree_no, faculty, count, male, female, pct }: any) => {
                  const malePct = count > 0 ? (male / count) * 100 : 0;
                  const femalePct = count > 0 ? (female / count) * 100 : 0;
                  return (<TableRow key={id || code || name} className="border-b border-slate-200 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                                          <TableCell className="font-bold text-slate-900 dark:text-white py-3 text-xs leading-snug">
                                            {name}
                                          </TableCell>
                                          <TableCell className="py-3 text-xs">
                                            <span className="font-bold text-slate-800 dark:text-slate-200">
                                              {degree_no !== null && degree_no !== undefined ? `Degree #${degree_no}` : "Degree # -"}
                                            </span>
                                            {faculty ? (<span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block leading-tight mt-0.5">
                                                {faculty}
                                              </span>) : null}
                                          </TableCell>
                                          <TableCell className="text-right font-bold text-slate-900 dark:text-white py-3">
                                            {count}
                                          </TableCell>
                                          <TableCell className="py-2">
                                            <div className="flex flex-col gap-1 max-w-[180px] mx-auto">
                                              <div className="flex justify-between text-[9px] font-bold">
                                                <span className="text-sky-600 dark:text-sky-400">M: {male} ({malePct.toFixed(1)}%)</span>
                                                <span className="text-pink-600 dark:text-pink-400">F: {female} ({femalePct.toFixed(1)}%)</span>
                                              </div>
                                              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full flex overflow-hidden">
                                                <div className="bg-sky-500 h-full" style={{ width: `${malePct}%` }}/>
                                                <div className="bg-pink-500 h-full" style={{ width: `${femalePct}%` }}/>
                                              </div>
                                            </div>
                                          </TableCell>
                                          <TableCell className="text-right py-3">
                                            <div className="flex items-center justify-end gap-2">
                                              <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{pct.toFixed(1)}%</span>
                                              <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-blue-600 dark:bg-blue-500 rounded-full" style={{ width: `${pct}%` }}/>
                                              </div>
                                            </div>
                                          </TableCell>
                                        </TableRow>);
              }))}
                                </TableBody>
                              </Table>
                            </div>
                          </CardContent>
                        </Card>
                      </div>)}
      
                    {/* PART 2: ACADEMIC STAFF STATISTICS */}
                    {statsSubTab === "staff" && (<div className="space-y-6">
                        {/* Staff Overview Stat Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          {/* Total Staff Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-indigo-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0">
                              <Users className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
                                Total Staff {statsStaffProcessionFilter ? "(Filtered)" : "(All)"}
                              </div>
                              <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                                {filteredStaffStats.totalCount}
                              </div>
                            </div>
                          </Card>
      
                          {/* Attending Staff Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-emerald-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-emerald-600/10 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
                              <UserCheck className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Attending Staff</div>
                              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                                {filteredStaffStats.attendingCount}
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 ml-1.5">
                                  ({filteredStaffStats.totalCount > 0 ? ((filteredStaffStats.attendingCount / filteredStaffStats.totalCount) * 100).toFixed(1) : 0}%)
                                </span>
                              </div>
                            </div>
                          </Card>
      
                          {/* Not Attending Staff Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-amber-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-amber-600/10 dark:bg-amber-600/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
                              <XCircle className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Not Attending</div>
                              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                                {filteredStaffStats.notAttendingCount}
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 ml-1.5">
                                  ({filteredStaffStats.totalCount > 0 ? ((filteredStaffStats.notAttendingCount / filteredStaffStats.totalCount) * 100).toFixed(1) : 0}%)
                                </span>
                              </div>
                            </div>
                          </Card>
      
                          {/* No Response Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 h-16 w-16 bg-slate-500/5 rounded-bl-full pointer-events-none"/>
                            <div className="h-10 w-10 rounded-xl bg-slate-600/10 dark:bg-slate-600/20 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold shrink-0">
                              <Clock className="h-5 w-5"/>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">No Response</div>
                              <div className="text-2xl font-black text-slate-700 dark:text-slate-300 mt-0.5">
                                {filteredStaffStats.noResponseCount}
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 ml-1.5">
                                  ({filteredStaffStats.totalCount > 0 ? ((filteredStaffStats.noResponseCount / filteredStaffStats.totalCount) * 100).toFixed(1) : 0}%)
                                </span>
                              </div>
                            </div>
                          </Card>
                        </div>
      
                        {/* Two Column Grid for Procession Breakdown & Faculty Cloak Requests */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
                          {/* Procession Attendance Breakdown Table */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                              <div>
                                <CardTitle className="text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                                  <Layers className="h-4 w-4 text-blue-500"/>
                                  <span>Procession Attendance Breakdown</span>
                                </CardTitle>
                                <CardDescription className="text-[11px] text-slate-500 mt-0.5">
                                  Attending and not attending staff counts filterable by procession.
                                </CardDescription>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-2">
                              <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto">
                                <Table className="text-xs">
                                  <TableHeader className="bg-slate-100/80 dark:bg-slate-800">
                                    <TableRow className="border-b border-slate-200 dark:border-slate-800">
                                      <TableHead className="font-bold text-slate-700 dark:text-slate-200">Procession Name</TableHead>
                                      <TableHead className="w-16 text-right font-bold text-slate-700 dark:text-slate-200">Total</TableHead>
                                      <TableHead className="w-24 text-right font-bold text-emerald-600 dark:text-emerald-400">Attending</TableHead>
                                      <TableHead className="w-24 text-right font-bold text-amber-600 dark:text-amber-400">Not Attending</TableHead>
                                      <TableHead className="w-16 text-right font-bold text-slate-500 dark:text-slate-400">Pending</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {filteredStaffStats.processionCounts.length === 0 ? (<TableRow>
                                        <TableCell colSpan={5} className="text-center py-4 text-slate-400 italic">
                                          No procession data available
                                        </TableCell>
                                      </TableRow>) : (filteredStaffStats.processionCounts.map((p: any) => (<TableRow key={p.label} className={`border-b border-slate-200 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors ${statsStaffProcessionFilter === p.label ? "bg-blue-50/50 dark:bg-blue-950/30 font-bold" : ""}`}>
                                          <TableCell className="font-bold text-slate-900 dark:text-white py-2.5">
                                            {p.label}
                                          </TableCell>
                                          <TableCell className="text-right font-bold text-slate-900 dark:text-white py-2.5">
                                            {p.total}
                                          </TableCell>
                                          <TableCell className="text-right font-bold text-emerald-600 dark:text-emerald-400 py-2.5">
                                            {p.attending}
                                            {p.total > 0 && (<span className="text-[10px] font-normal text-slate-400 block leading-none mt-0.5">
                                                {((p.attending / p.total) * 100).toFixed(0)}%
                                              </span>)}
                                          </TableCell>
                                          <TableCell className="text-right font-bold text-amber-600 dark:text-amber-400 py-2.5">
                                            {p.notAttending}
                                            {p.total > 0 && (<span className="text-[10px] font-normal text-slate-400 block leading-none mt-0.5">
                                                {((p.notAttending / p.total) * 100).toFixed(0)}%
                                              </span>)}
                                          </TableCell>
                                          <TableCell className="text-right font-bold text-slate-500 dark:text-slate-400 py-2.5">
                                            {p.noResponse}
                                          </TableCell>
                                        </TableRow>)))}
                                  </TableBody>
                                </Table>
                              </div>
                            </CardContent>
                          </Card>
      
                          {/* Faculty Cloak Allocation Card */}
                          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                              <div>
                                <CardTitle className="text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                                  <Award className="h-4 w-4 text-purple-500"/>
                                  <span>Faculty Cloak Allocations</span>
                                </CardTitle>
                                <CardDescription className="text-[11px] text-slate-500 mt-0.5">
                                  Requested academic cloak types per faculty (PhD, Master, PG Diploma, Bachelor, etc.).
                                </CardDescription>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-2">
                              <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto">
                                <Table className="text-xs">
                                  <TableHeader className="bg-slate-100/80 dark:bg-slate-800">
                                    <TableRow className="border-b border-slate-200 dark:border-slate-800">
                                      <TableHead className="font-bold text-slate-700 dark:text-slate-200">Faculty</TableHead>
                                      <TableHead className="w-20 text-right font-bold text-slate-700 dark:text-slate-200">Total Cloaks</TableHead>
                                      {filteredStaffStats.allCloakTypes.map((cType: any) => (<TableHead key={cType} className="text-center font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap px-2">
                                          {cType}
                                        </TableHead>))}
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {filteredStaffStats.facultyCloaksList.length === 0 ? (<TableRow>
                                        <TableCell colSpan={2 + Math.max(1, filteredStaffStats.allCloakTypes.length)} className="text-center py-4 text-slate-400 italic">
                                          No requested cloak data available
                                        </TableCell>
                                      </TableRow>) : (<>
                                        {filteredStaffStats.facultyCloaksList.map((item: any) => (<TableRow key={item.faculty} className="border-b border-slate-200 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                                            <TableCell className="font-bold text-slate-900 dark:text-white py-2.5">
                                              {item.faculty}
                                            </TableCell>
                                            <TableCell className="text-right font-bold text-purple-600 dark:text-purple-400 py-2.5">
                                              {item.totalFacCloaks}
                                            </TableCell>
                                            {filteredStaffStats.allCloakTypes.map((cType: any) => {
                          const count = item.cloaks[cType] || 0;
                          return (<TableCell key={cType} className="text-center py-2.5 font-medium">
                                                  {count > 0 ? (<Badge variant="secondary" className="bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-bold text-[10px] px-2 py-0.5 border border-purple-200 dark:border-purple-800">
                                                      {count}
                                                    </Badge>) : (<span className="text-slate-300 dark:text-slate-700 text-[11px]">-</span>)}
                                                </TableCell>);
                      })}
                                          </TableRow>))}
                                        <TableRow className="border-t-2 border-slate-300 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800/90 font-bold">
                                          <TableCell className="font-black text-slate-900 dark:text-white py-3">
                                            Total Cloaks
                                          </TableCell>
                                          <TableCell className="text-right font-black text-purple-700 dark:text-purple-300 py-3">
                                            {filteredStaffStats.grandTotalCloaks}
                                          </TableCell>
                                          {filteredStaffStats.allCloakTypes.map((cType: any) => {
                      const totalForType = filteredStaffStats.cloakTypeTotals?.[cType] || 0;
                      return (<TableCell key={cType} className="text-center py-3 font-black text-purple-700 dark:text-purple-300">
                                                {totalForType > 0 ? (<Badge className="bg-purple-600 text-white font-black text-[10px] px-2 py-0.5 shadow-xs">
                                                    {totalForType}
                                                  </Badge>) : (<span className="text-slate-400 dark:text-slate-600 text-[11px]">-</span>)}
                                              </TableCell>);
                  })}
                                        </TableRow>
                                      </>)}
                                  </TableBody>
                                </Table>
                              </div>
                            </CardContent>
                          </Card>
      
                        </div>
                      </div>)}
      
                  </div>
    </>
  );
}
