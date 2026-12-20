// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: pass_layout
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import type { ConvocationSession } from "@/types/database";

export interface AdminTabPassLayoutProps {
  activeConvocationYear: string;
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  convocationSessions: ConvocationSession[];
  execPassEditorCommand: any;
  handlePassIframeLoad: any;
  handleSavePassDates: any;
  handleUpdatePassTemplate: any;
  initialPassTemplateBody: string;
  insertPassPlaceholderAtCursor: any;
  loading: boolean;
  passIframeRef: React.RefObject<HTMLIFrameElement | null>;
  passSessionOverrides: Record<string, { passDate: string; passTime: string }>;
  passTemplateSubject: string;
  selectedPassTemplateKey: "pass_page_1" | "pass_page_2" | "pass_page_3" | "pass_page_4";
  setPassSessionOverrides: React.Dispatch<React.SetStateAction<Record<string, { passDate: string; passTime: string }>>>;
  setPassTemplateSubject: React.Dispatch<React.SetStateAction<string>>;
  setSelectedPassTemplateKey: React.Dispatch<React.SetStateAction<"pass_page_1" | "pass_page_2" | "pass_page_3" | "pass_page_4">>;
  setShowPassLayoutEditor: React.Dispatch<React.SetStateAction<boolean>>;
  showPassLayoutEditor: boolean;
}

export function AdminTabPassLayout({
  activeConvocationYear,
  activeTab,
  convocationSessions,
  execPassEditorCommand,
  handlePassIframeLoad,
  handleSavePassDates,
  handleUpdatePassTemplate,
  initialPassTemplateBody,
  insertPassPlaceholderAtCursor,
  loading,
  passIframeRef,
  passSessionOverrides,
  passTemplateSubject,
  selectedPassTemplateKey,
  setPassSessionOverrides,
  setPassTemplateSubject,
  setSelectedPassTemplateKey,
  setShowPassLayoutEditor,
  showPassLayoutEditor,
}: AdminTabPassLayoutProps) {
  return (
    <>
      <div className="space-y-6">
                    {/* Collapsible Student Pass Page Layout Editor */}
                    <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                            <span>Student Pass Page Layout Editor</span>
                            <InfoTooltip content="Customize layout details for each of the 4 pages printed on the A4 sheet with dynamic live preview."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Customize layout details for each of the 4 pages printed on the A4 sheet with dynamic live preview.
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-400 mr-2">
                            Cohort: {activeConvocationYear}
                          </span>
                          <Button variant="ghost" size="icon" onClick={() => setShowPassLayoutEditor(!showPassLayoutEditor)} className="h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800" title={showPassLayoutEditor ? "Collapse Editor" : "Expand Editor"}>
                            <ChevronDown className={`h-4.5 w-4.5 text-slate-600 dark:text-slate-400 transition-transform duration-200 ${showPassLayoutEditor ? "rotate-180" : ""}`}/>
                          </Button>
                        </div>
                      </CardHeader>
                      {showPassLayoutEditor && (<CardContent className="pt-4 border-t border-slate-100 dark:border-slate-900">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Left Column: Selector & Settings */}
                            <div className="lg:col-span-4 space-y-5 border-r border-slate-100 dark:border-slate-900 pr-6 flex flex-col justify-between">
                              <div className="space-y-5">
                                <div className="space-y-2">
                                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                                    Select Pass Page
                                  </Label>
                                  <div className="flex flex-col gap-2">
                                    {[
                  { key: "pass_page_1", label: "Page 1 - Details Box", desc: "Front Left side. Seat no, graduand details, Cloak checkboxes." },
                  { key: "pass_page_2", label: "Page 2 - Cover Box", desc: "Front Right side. Crest, Convocation details, session data." },
                  { key: "pass_page_3", label: "Page 3 - Rules & Instructions", desc: "Back Left side. Standard rules and entry instructions." },
                  { key: "pass_page_4", label: "Page 4 - General Guidelines", desc: "Back Right side. General rules and contact office info." },
              ].map((pageItem: any) => (<button key={pageItem.key} type="button" onClick={() => setSelectedPassTemplateKey(pageItem.key as any)} className={`w-full text-left p-3 rounded-xl border transition-all ${selectedPassTemplateKey === pageItem.key
                      ? "bg-blue-600 text-white border-blue-600 shadow-md"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900"}`}>
                                        <div className="text-xs font-bold">{pageItem.label}</div>
                                        <div className={`text-[9px] mt-1 ${selectedPassTemplateKey === pageItem.key ? "text-blue-100" : "text-slate-500"}`}>
                                          {pageItem.desc}
                                        </div>
                                      </button>))}
                                  </div>
                                </div>
      
                                <form onSubmit={handleUpdatePassTemplate} className="space-y-4">
                                  <div className="space-y-1.5">
                                    <Label htmlFor="passTemplateSubject" className="text-[10px] uppercase font-bold text-slate-500">
                                      Template Label / Title
                                    </Label>
                                    <Input id="passTemplateSubject" required value={passTemplateSubject} onChange={(e: any) => setPassTemplateSubject(e.target.value)} className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-xs rounded-lg h-9"/>
                                  </div>
      
                                  <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg shadow flex items-center justify-center gap-1.5">
                                    {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : ("Save Page Layout")}
                                  </Button>
                                </form>
      
                                {/* Session date/time overrides specifically for student passes */}
                                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/10">
                                  <div className="space-y-1">
                                    <h4 className="text-xs font-bold text-slate-955 dark:text-white">
                                      Pass Date & Time Overrides
                                    </h4>
                                    <p className="text-[10px] text-slate-500">
                                      Configure date & time strings exclusively for student pass printing. Does not affect timeline timelines or session mappings.
                                    </p>
                                  </div>
                                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                                    {convocationSessions.map((sess: any) => (<div key={sess.id} className="space-y-2 border-b border-slate-100 dark:border-slate-900 pb-2.5 last:border-0 last:pb-0">
                                        <div className="text-[10px] font-black text-slate-600 dark:text-slate-400">
                                          Session {sess.session_number}: {sess.session_name || `Session ${sess.session_number}`}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                          <div className="space-y-1">
                                            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block">Date Text</span>
                                            <Input type="text" placeholder="e.g. 13th October 2026" value={passSessionOverrides[sess.id]?.passDate || ""} onChange={(e: any) => setPassSessionOverrides({
                      ...passSessionOverrides,
                      [sess.id]: {
                          ...(passSessionOverrides[sess.id] || { passTime: "" }),
                          passDate: e.target.value
                      }
                  })} className="h-8 text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 rounded-lg px-2"/>
                                          </div>
                                          <div className="space-y-1">
                                            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block">Time Text</span>
                                            <Input type="text" placeholder="e.g. 08.00 A.M." value={passSessionOverrides[sess.id]?.passTime || ""} onChange={(e: any) => setPassSessionOverrides({
                      ...passSessionOverrides,
                      [sess.id]: {
                          ...(passSessionOverrides[sess.id] || { passDate: "" }),
                          passTime: e.target.value
                      }
                  })} className="h-8 text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 rounded-lg px-2"/>
                                          </div>
                                        </div>
                                      </div>))}
                                  </div>
                                  <Button type="button" onClick={handleSavePassDates} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-8 text-xs rounded-lg shadow">
                                    {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto"/> : "Save Pass Dates/Times"}
                                  </Button>
                                </div>
                              </div>
      
                              <div className="bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 p-4 rounded-xl text-[11px] space-y-1.5 mt-4">
                                <div className="font-bold uppercase tracking-wider">
                                  Interactive Visual Editing
                                </div>
                                <div>
                                  Click directly on any text inside the live preview on the right to edit the content. Your changes will be saved to the page template.
                                </div>
                              </div>
                            </div>
      
                            {/* Right Column: Visual Editor Frame */}
                            <div className="lg:col-span-8 space-y-1.5">
                              <Label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Student Pass Live Preview Editor
                              </Label>
                              <div className="w-full border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden bg-white h-[550px] flex flex-col shadow-inner">
                                <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-450"/>
                                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-450"/>
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-450"/>
                                  </div>
                                </div>
      
                                {/* Toolbar */}
                                <div className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 py-1.5 flex flex-wrap items-center gap-1">
                                  {/* Text Formatting */}
                                  <button type="button" onClick={() => execPassEditorCommand("bold")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 font-bold text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Bold">
                                    B
                                  </button>
                                  <button type="button" onClick={() => execPassEditorCommand("italic")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 italic text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Italic">
                                    I
                                  </button>
                                  <button type="button" onClick={() => execPassEditorCommand("underline")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 underline text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Underline">
                                    U
                                  </button>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Color Picker */}
                                  <div className="flex items-center gap-1">
                                    <input type="color" onChange={(e: any) => execPassEditorCommand("foreColor", e.target.value)} className="w-6 h-6 p-0 border border-slate-300 dark:border-slate-700 rounded cursor-pointer" title="Text Color"/>
                                  </div>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Font Size Dropdown */}
                                  <select onChange={(e: any) => execPassEditorCommand("fontSize", e.target.value)} className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-xs px-1.5 py-0.5 h-6 text-slate-700 dark:text-slate-300 focus:outline-none" title="Font Size" defaultValue="3">
                                    <option value="1">Extra Small</option>
                                    <option value="2">Small</option>
                                    <option value="3">Normal</option>
                                    <option value="4">Medium</option>
                                    <option value="5">Large</option>
                                    <option value="6">Extra Large</option>
                                    <option value="7">Huge</option>
                                  </select>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
      
                                  {/* Alignments */}
                                  <button type="button" onClick={() => execPassEditorCommand("justifyLeft")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Align Left">
                                    ⎹═
                                  </button>
                                  <button type="button" onClick={() => execPassEditorCommand("justifyCenter")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Align Center">
                                    ═
                                  </button>
                                  <button type="button" onClick={() => execPassEditorCommand("justifyRight")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Align Right">
                                    ═⎹
                                  </button>
                                  <button type="button" onClick={() => execPassEditorCommand("justifyFull")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Justify">
                                    𝌆
                                  </button>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Lists */}
                                  <button type="button" onClick={() => execPassEditorCommand("insertUnorderedList")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Bullet List">
                                    •=
                                  </button>
                                  <button type="button" onClick={() => execPassEditorCommand("insertOrderedList")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Numbered List">
                                    1=
                                  </button>
      
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  <select onChange={(e: any) => {
                  if (e.target.value) {
                      insertPassPlaceholderAtCursor(e.target.value);
                      e.target.value = "";
                  }
              }} className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded text-xs px-2 py-0.5 h-6 text-blue-700 dark:text-blue-300 focus:outline-none font-bold" title="Insert Placeholder" defaultValue="">
                                    <option value="" disabled>Insert Placeholder...</option>
                                    <optgroup label="Student Details">
                                      <option value="{{seat_no}}">{"Seat Number ({{seat_no}})"}</option>
                                      <option value="{{student_name}}">{"Student Name ({{student_name}})"}</option>
                                      <option value="{{faculty}}">{"Faculty ({{faculty}})"}</option>
                                    </optgroup>
                                    <optgroup label="General Convocation Details">
                                      <option value="{{session_name}}">{"Session Name ({{session_name}})"}</option>
                                      <option value="{{auditorium}}">{"Auditorium ({{auditorium}})"}</option>
                                    </optgroup>
                                    <optgroup label="Sinhala Placeholders">
                                      <option value="{{session_number_si}}">{"Session Number Si ({{session_number_si}})"}</option>
                                      <option value="{{session_date_time_si}}">{"Session Date & Time Si ({{session_date_time_si}})"}</option>
                                      <option value="{{session_date_dots}}">{"Date Dots Si ({{session_date_dots}})"}</option>
                                      <option value="{{session_time_si}}">{"Session Time Si ({{session_time_si}})"}</option>
                                      <option value="{{report_time_si}}">{"Report Time Si ({{report_time_si}})"}</option>
                                      <option value="{{adjusted_time_si}}">{"Adjusted Time Si ({{adjusted_time_si}})"}</option>
                                    </optgroup>
                                    <optgroup label="Tamil Placeholders">
                                      <option value="{{session_number_ta}}">{"Session Number Ta ({{session_number_ta}})"}</option>
                                      <option value="{{session_date_time_ta}}">{"Session Date & Time Ta ({{session_date_time_ta}})"}</option>
                                      <option value="{{session_date_dots_ta}}">{"Date Dots Ta ({{session_date_dots_ta}})"}</option>
                                      <option value="{{session_time_ta}}">{"Session Time Ta ({{session_time_ta}})"}</option>
                                      <option value="{{report_time_ta}}">{"Report Time Ta ({{report_time_ta}})"}</option>
                                      <option value="{{report_time_ta_full}}">{"Report Time Ta Full ({{report_time_ta_full}})"}</option>
                                      <option value="{{adjusted_time_ta}}">{"Adjusted Time Ta ({{adjusted_time_ta}})"}</option>
                                      <option value="{{adjusted_time_ta_full}}">{"Adjusted Time Ta Full ({{adjusted_time_ta_full}})"}</option>
                                    </optgroup>
                                    <optgroup label="English Placeholders">
                                      <option value="{{session_number_en}}">{"Session Number En ({{session_number_en}})"}</option>
                                      <option value="{{session_date_time_en}}">{"Session Date & Time En ({{session_date_time_en}})"}</option>
                                      <option value="{{session_date_dots_en}}">{"Date Dots En ({{session_date_dots_en}})"}</option>
                                      <option value="{{session_time_en}}">{"Session Time En ({{session_time_en}})"}</option>
                                      <option value="{{report_time_en}}">{"Report Time En ({{report_time_en}})"}</option>
                                      <option value="{{adjusted_time_en}}">{"Adjusted Time En ({{adjusted_time_en}})"}</option>
                                    </optgroup>
                                  </select>
                                </div>
      
                                <iframe ref={passIframeRef} title="Pass Live Preview" srcDoc={initialPassTemplateBody} onLoad={handlePassIframeLoad} className="w-full flex-1 border-0 bg-white" sandbox="allow-same-origin"/>
                              </div>
                            </div>
                          </div>
                        </CardContent>)}
                    </Card>
                  </div>
    </>
  );
}
