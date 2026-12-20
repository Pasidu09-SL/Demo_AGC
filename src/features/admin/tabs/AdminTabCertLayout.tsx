// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: cert_layout
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { Download } from "lucide-react";
import { GraduationCap } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";
import { formatEnglishVerbalDate } from "../admin-shared";
import { formatSinhalaDate } from "../admin-shared";
import { formatTamilDate } from "../admin-shared";
import type { Degree } from "@/types/database";

export interface AdminTabCertLayoutProps {
  activeConvocationYear: string;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  approvedStudentsLoading: boolean;
  certConfigTab: "front" | "back_si" | "back_ta";
  degrees: Degree[];
  facultiesList: any;
  filteredMockStudents: any;
  handleDownloadMockCertificate: any;
  handleSaveLayoutConfig: any;
  layoutConfig: any;
  layoutLoading: boolean;
  loading: boolean;
  mockDegreeFilter: string;
  mockFacultyFilter: string;
  mockGraduationDate: string;
  mockPreviewDownloading: boolean;
  mockSearchQuery: string;
  mockStudentName: string;
  selectedMockDegreeCode: string;
  setCertConfigTab: React.Dispatch<React.SetStateAction<"front" | "back_si" | "back_ta">>;
  setMockDegreeFilter: React.Dispatch<React.SetStateAction<string>>;
  setMockFacultyFilter: React.Dispatch<React.SetStateAction<string>>;
  setMockGraduationDate: React.Dispatch<React.SetStateAction<string>>;
  setMockSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setMockStudentName: React.Dispatch<React.SetStateAction<string>>;
  setSelectedMockDegreeCode: React.Dispatch<React.SetStateAction<string>>;
  showCertLayoutEditor: boolean;
  updateLayoutField: any;
}

export function AdminTabCertLayout({
  activeConvocationYear,
  activeTab,
  approvedStudentsLoading,
  certConfigTab,
  degrees,
  facultiesList,
  filteredMockStudents,
  handleDownloadMockCertificate,
  handleSaveLayoutConfig,
  layoutConfig,
  layoutLoading,
  loading,
  mockDegreeFilter,
  mockFacultyFilter,
  mockGraduationDate,
  mockPreviewDownloading,
  mockSearchQuery,
  mockStudentName,
  selectedMockDegreeCode,
  setCertConfigTab,
  setMockDegreeFilter,
  setMockFacultyFilter,
  setMockGraduationDate,
  setMockSearchQuery,
  setMockStudentName,
  setSelectedMockDegreeCode,
  showCertLayoutEditor,
  updateLayoutField,
}: AdminTabCertLayoutProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Collapsible Certificate Layout Manager */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <span>Certificate Layout Manager</span>
                            <InfoTooltip content="Configure the textual elements and signing authorities that appear on generated certificates."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Enter certificate text parameters manually. Changes will render dynamically on generated student certificates.
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-400 mr-2">
                            Cohort: {activeConvocationYear}
                          </span>
                          <Button onClick={handleSaveLayoutConfig} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 rounded-xl font-bold shadow-md shadow-blue-500/10 mr-1">
                            Save Layout Config
                          </Button>
                        </div>
                      </CardHeader>
                      {showCertLayoutEditor && (<CardContent className="pt-6 border-t border-slate-100 dark:border-slate-900">
                          {layoutLoading || !layoutConfig ? (<div className="flex flex-col items-center justify-center py-20 gap-3">
                              <Loader2 className="h-8 w-8 text-blue-500 animate-spin"/>
                              <span className="text-xs font-bold text-slate-500">
                                Loading layout configuration...
                              </span>
                            </div>) : (<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                              {/* Left Column: Form Controls (6 columns) */}
                              <div className="lg:col-span-6 space-y-6">
                                <div className="space-y-1">
                                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    Layout Sections
                                  </span>
                                  <div className="flex gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800/80">
                                    {[
                      { id: "front", label: "Front (English)" },
                      { id: "back_si", label: "Back (Sinhala)" },
                      { id: "back_ta", label: "Back (Tamil)" },
                  ].map((tab: any) => (<button key={tab.id} type="button" onClick={() => setCertConfigTab(tab.id as any)} className={`flex-1 py-1.5 px-3 text-[11px] font-extrabold rounded-lg transition-all text-center leading-tight ${certConfigTab === tab.id
                          ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-755 dark:hover:text-slate-200"}`}>
                                        {tab.label}
                                      </button>))}
                                  </div>
                                </div>
      
                                {/* Tab Contents */}
                                {certConfigTab === "front" && (<div className="space-y-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 p-5 rounded-2xl">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                                      <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                        Front Side Settings
                                      </h3>
                                    </div>
      
      
      
                                    <div className="space-y-1.5">
                                      <Label htmlFor="f_reg_title" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                        Registrar Title
                                      </Label>
                                      <Input id="f_reg_title" value={layoutConfig.f_reg_title || ""} onChange={(e: any) => updateLayoutField("f_reg_title", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9" placeholder="e.g. Registrar"/>
                                    </div>
      
                                    <div className="space-y-1.5">
                                      <Label htmlFor="f_vc_title" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                        Vice Chancellor Title
                                      </Label>
                                      <Input id="f_vc_title" value={layoutConfig.f_vc_title || ""} onChange={(e: any) => updateLayoutField("f_vc_title", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9" placeholder="e.g. Acting Vice Chancellor"/>
                                    </div>
                                  </div>)}
      
                                {certConfigTab === "back_si" && (<div className="space-y-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 p-5 rounded-2xl">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                      <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                        Back Side (Sinhala) Settings
                                      </h3>
                                    </div>
      
      
      
                                    <div className="border-t border-slate-100 dark:border-slate-900 my-2 pt-2"/>
      
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_si_reg_name" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                          Registrar Name (Si)
                                        </Label>
                                        <Input id="b_si_reg_name" value={layoutConfig.b_si_reg_name || ""} onChange={(e: any) => updateLayoutField("b_si_reg_name", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="එස්.සී. හේරත්"/>
                                      </div>
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_si_reg_title" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                          Registrar Title (Si)
                                        </Label>
                                        <Input id="b_si_reg_title" value={layoutConfig.b_si_reg_title || ""} onChange={(e: any) => updateLayoutField("b_si_reg_title", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="ලේඛකාධිකාරි"/>
                                      </div>
                                    </div>
      
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_si_vc_name" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                          VC Name (Si)
                                        </Label>
                                        <Input id="b_si_vc_name" value={layoutConfig.b_si_vc_name || ""} onChange={(e: any) => updateLayoutField("b_si_vc_name", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="වෛද්‍ය පී.එච්.ජේ. පුෂ්පකුමාර"/>
                                      </div>
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_si_vc_title" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                          VC Title (Si)
                                        </Label>
                                        <Input id="b_si_vc_title" value={layoutConfig.b_si_vc_title || ""} onChange={(e: any) => updateLayoutField("b_si_vc_title", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="වැඩ බලන උපකුලපති"/>
                                      </div>
                                    </div>
                                  </div>)}
      
                                {certConfigTab === "back_ta" && (<div className="space-y-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 p-5 rounded-2xl">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                                      <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                        Back Side (Tamil) Settings
                                      </h3>
                                    </div>
      
      
      
                                    <div className="border-t border-slate-100 dark:border-slate-900 my-2 pt-2"/>
      
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_ta_reg_name" className="text-[10px] uppercase font-bold text-slate-555">
                                          Registrar Name (Ta)
                                        </Label>
                                        <Input id="b_ta_reg_name" value={layoutConfig.b_ta_reg_name || ""} onChange={(e: any) => updateLayoutField("b_ta_reg_name", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="எஸ்.சி.ஹேரத்"/>
                                      </div>
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_ta_reg_title" className="text-[10px] uppercase font-bold text-slate-555">
                                          Registrar Title (Ta)
                                        </Label>
                                        <Input id="b_ta_reg_title" value={layoutConfig.b_ta_reg_title || ""} onChange={(e: any) => updateLayoutField("b_ta_reg_title", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="பதிவாளர்"/>
                                      </div>
                                    </div>
      
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_ta_vc_name" className="text-[10px] uppercase font-bold text-slate-555">
                                          VC Name (Ta)
                                        </Label>
                                        <Input id="b_ta_vc_name" value={layoutConfig.b_ta_vc_name || ""} onChange={(e: any) => updateLayoutField("b_ta_vc_name", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="வைத்தியர் பி.எச்.ஜி.ஜே. புஷ்பகுமார"/>
                                      </div>
                                      <div className="space-y-1.5">
                                        <Label htmlFor="b_ta_vc_title" className="text-[10px] uppercase font-bold text-slate-555">
                                          VC Title (Ta)
                                        </Label>
                                        <Input id="b_ta_vc_title" value={layoutConfig.b_ta_vc_title || ""} onChange={(e: any) => updateLayoutField("b_ta_vc_title", e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans" placeholder="பதில் உபவேந்தர்"/>
                                      </div>
                                    </div>
                                  </div>)}
                              </div>
      
                              {/* Right Column: Mock Certificate PDF Generation Section (6 columns) */}
                              <div className="lg:col-span-6 space-y-6">
                                <div className="space-y-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 p-5 rounded-2xl">
                                  <div className="flex items-center gap-2 mb-2">
                                    <GraduationCap className="h-5 w-5 text-blue-500"/>
                                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                      Mock Certificate Generator
                                    </h3>
                                  </div>
                                  <p className="text-[11px] text-slate-500 leading-relaxed">
                                    Review layout, spacing, and sizing rules by downloading a
                                    mock certificate with custom inputs. You can search and select an approved student to automatically populate their details.
                                  </p>
      
                                  {/* Approved Student Selector with Search & Filters */}
                                  <div className="space-y-3 border-t border-b border-slate-100 dark:border-slate-800/80 py-4 my-2">
                                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                                      Quick Populate: Approved Student List
                                    </span>
      
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                      <div className="space-y-1">
                                        <Label className="text-[9px] font-bold text-slate-500 uppercase">Search Student</Label>
                                        <Input value={mockSearchQuery} onChange={(e: any) => setMockSearchQuery(e.target.value)} placeholder="Search by reg no, index, name..." className="h-8 text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800"/>
                                      </div>
                                      <div className="space-y-1">
                                        <Label className="text-[9px] font-bold text-slate-500 uppercase">Faculty</Label>
                                        <select value={mockFacultyFilter} onChange={(e: any) => {
                      setMockFacultyFilter(e.target.value);
                      setMockDegreeFilter("all");
                  }} className="w-full h-8 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 text-slate-850 dark:text-slate-300 focus:outline-none">
                                          <option value="all">All Faculties</option>
                                          {facultiesList.map((f: any) => (<option key={f.id} value={f.name}>{f.name}</option>))}
                                        </select>
                                      </div>
                                      <div className="space-y-1">
                                        <Label className="text-[9px] font-bold text-slate-500 uppercase">Degree</Label>
                                        <select value={mockDegreeFilter} onChange={(e: any) => setMockDegreeFilter(e.target.value)} className="w-full h-8 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 text-slate-850 dark:text-slate-300 focus:outline-none">
                                          <option value="all">All Degrees</option>
                                          {degrees
                      .filter((d: any) => mockFacultyFilter === "all" || d.faculty === mockFacultyFilter)
                      .map((d: any) => (<option key={d.id} value={d.code}>{d.name_en} ({d.type})</option>))}
                                        </select>
                                      </div>
                                    </div>
      
                                    <div className="border border-slate-100 dark:border-slate-800/80 rounded-xl overflow-hidden bg-white dark:bg-slate-950">
                                      <div className="max-h-[160px] overflow-y-auto">
                                        {approvedStudentsLoading ? (<div className="flex items-center justify-center py-8 gap-2">
                                            <Loader2 className="h-4 w-4 text-blue-500 animate-spin"/>
                                            <span className="text-[10px] font-bold text-slate-500">Loading approved list...</span>
                                          </div>) : filteredMockStudents.length === 0 ? (<div className="text-center py-8 text-[11px] text-slate-400">
                                            No approved students found matching criteria.
                                          </div>) : (<Table className="text-[11px]">
                                            <TableHeader className="bg-slate-50 dark:bg-slate-900 sticky top-0 z-10">
                                              <TableRow>
                                                <TableHead className="py-1.5 h-7">Reg No / Index No</TableHead>
                                                <TableHead className="py-1.5 h-7">Name</TableHead>
                                                <TableHead className="py-1.5 h-7">Degree</TableHead>
                                              </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                              {filteredMockStudents.map((st: any) => {
                          const isSelected = mockStudentName === (st.full_name || st.name_with_initials) && selectedMockDegreeCode === st.degree_code;
                          return (<TableRow key={st.id} onClick={() => {
                                  setMockStudentName(st.full_name || st.name_with_initials || "");
                                  setSelectedMockDegreeCode(st.degree_code || "");
                              }} className={`cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/50 ${isSelected ? "bg-blue-50/50 dark:bg-blue-950/20 font-semibold text-blue-600 dark:text-blue-400" : ""}`}>
                                                    <TableCell className="py-1.5 font-mono">
                                                      {st.registration_no}<br />
                                                      <span className="text-[9px] text-slate-400">{st.index_no}</span>
                                                    </TableCell>
                                                    <TableCell className="py-1.5 truncate max-w-[150px]">
                                                      {st.full_name || st.name_with_initials}
                                                    </TableCell>
                                                    <TableCell className="py-1.5 truncate max-w-[100px]" title={st.degree_name_en}>
                                                      {st.degree_code}
                                                    </TableCell>
                                                  </TableRow>);
                      })}
                                            </TableBody>
                                          </Table>)}
                                      </div>
                                    </div>
                                  </div>
      
                                  <div className="space-y-1.5">
                                    <Label htmlFor="mock_student_name" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                      Mock Student Name
                                    </Label>
                                    <Input id="mock_student_name" value={mockStudentName} onChange={(e: any) => setMockStudentName(e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9" placeholder="e.g. KUMARA A.B.C.D.E.F."/>
                                  </div>
      
                                  <div className="space-y-1.5">
                                    <Label htmlFor="mock_degree_select" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                      Select Mock Degree
                                    </Label>
                                    <select id="mock_degree_select" value={selectedMockDegreeCode} onChange={(e: any) => setSelectedMockDegreeCode(e.target.value)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-850 dark:text-slate-300 px-3 py-2 rounded-lg focus:outline-none h-9 font-medium">
                                      {degrees.length === 0 ? (<option value="">
                                          No degrees available in system
                                        </option>) : (degrees.map((d: any) => (<option key={d.code} value={d.code}>
                                            {`${d.name_en} (${d.type})`}
                                          </option>)))}
                                    </select>
                                  </div>
      
                                  <div className="space-y-1.5">
                                    <Label htmlFor="mock_graduation_date" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                      Convocation Date
                                    </Label>
                                    <Input type="date" id="mock_graduation_date" value={mockGraduationDate} onChange={(e: any) => setMockGraduationDate(e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9 font-sans"/>
                                    <div className="text-[10px] bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl space-y-1 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800/40 mt-1.5">
                                      <div className="font-bold text-[8px] uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">Multilingual Date Previews:</div>
                                      <div className="truncate"><span className="font-semibold text-slate-700 dark:text-slate-350">English:</span> {formatEnglishVerbalDate(mockGraduationDate) || "—"}</div>
                                      <div className="truncate"><span className="font-semibold text-slate-700 dark:text-slate-350">Sinhala:</span> {formatSinhalaDate(mockGraduationDate) || "—"}</div>
                                      <div className="truncate"><span className="font-semibold text-slate-700 dark:text-slate-350">Tamil:</span> {formatTamilDate(mockGraduationDate) || "—"}</div>
                                    </div>
                                  </div>
      
                                  <div className="pt-2">
                                    <Button onClick={handleDownloadMockCertificate} disabled={mockPreviewDownloading || !layoutConfig} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold h-10 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 transition-all duration-200">
                                      {mockPreviewDownloading ? (<>
                                          <Loader2 className="h-4 w-4 animate-spin mr-1.5"/>
                                          Generating Mock PDF...
                                        </>) : (<>
                                          <Download className="h-4 w-4"/>
                                          Download Mock Certificate PDF
                                        </>)}
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>)}
                        </CardContent>)}
                    </Card>
                  </div>
    </>
  );
}
