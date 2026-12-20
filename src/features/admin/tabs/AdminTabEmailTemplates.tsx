// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: email_templates
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { InfoTooltip } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { TooltipContent } from "@/components/ui/tooltip";
import { TooltipTrigger } from "@/components/ui/tooltip";

export interface AdminTabEmailTemplatesProps {
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  emailConfigTarget: 'student' | 'staff';
  execEditorCommand: any;
  handleIframeLoad: any;
  handleUpdateTemplate: any;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  initialTemplateBody: string;
  insertPlaceholderAtCursor: any;
  loading: boolean;
  selectedTemplateKey: | "magic_link" | "rejection" | "confirmation" | "in_absentia" | "pass_page_1" | "pass_page_2" | "pass_page_3" | "pass_page_4";
  setEmailConfigTarget: React.Dispatch<React.SetStateAction<'student' | 'staff'>>;
  setSelectedTemplateKey: React.Dispatch<React.SetStateAction<| "magic_link" | "rejection" | "confirmation" | "in_absentia" | "pass_page_1" | "pass_page_2" | "pass_page_3" | "pass_page_4">>;
  setTemplateSubject: React.Dispatch<React.SetStateAction<string>>;
  staffUser: any;
  templateSubject: string;
}

export function AdminTabEmailTemplates({
  activeTab,
  emailConfigTarget,
  execEditorCommand,
  handleIframeLoad,
  handleUpdateTemplate,
  iframeRef,
  initialTemplateBody,
  insertPlaceholderAtCursor,
  loading,
  selectedTemplateKey,
  setEmailConfigTarget,
  setSelectedTemplateKey,
  setTemplateSubject,
  staffUser,
  templateSubject,
}: AdminTabEmailTemplatesProps) {
  return (
    <>
      <div className="space-y-6">
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                        <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div>
                            <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                              <span>Email Configuration Editor</span>
                              <InfoTooltip content="Allows administrators to customize template subject lines and modify HTML bodies for both Student and Academic Staff system notifications. Supports dynamic placeholders like {{student_name}}, {{staff_name}}, and session details."/>
                            </CardTitle>
                            <CardDescription className="text-[11px] text-slate-500">
                              Customize subject lines and responsive HTML templates for all system notifications with dynamic live preview.
                            </CardDescription>
                          </div>
      
                          {/* Student vs Staff Toggle Switcher */}
                          <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl shrink-0 gap-1 border border-slate-200 dark:border-slate-800">
                            <Tooltip>
                              <TooltipTrigger onClick={() => {
              setEmailConfigTarget("student");
              setSelectedTemplateKey("magic_link" as any);
          }} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${emailConfigTarget === "student"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                                Student Email Templates
                              </TooltipTrigger>
                              <TooltipContent>
                                Configure email templates sent to graduands (onboarding, rejection, seat confirmation, in absentia).
                              </TooltipContent>
                            </Tooltip>
      
                            <Tooltip>
                              <TooltipTrigger onClick={() => {
              setEmailConfigTarget("staff");
              setSelectedTemplateKey("academic_staff_magic_link" as any);
          }} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${emailConfigTarget === "staff"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                                Staff Email Templates
                              </TooltipTrigger>
                              <TooltipContent>
                                Configure email templates sent to academic staff (onboarding magic link, change request rejection, seat confirmation).
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Left Column: Selector & Settings */}
                            <div className="lg:col-span-4 space-y-5 border-r border-slate-100 dark:border-slate-900 pr-6 flex flex-col justify-between">
                              <div className="space-y-5">
                                <div className="space-y-2">
                                  <Label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                    Select Template Key ({emailConfigTarget === 'student' ? 'Student' : 'Staff'})
                                  </Label>
                                  <div className="flex flex-col gap-2">
                                    {(emailConfigTarget === "student"
              ? [
                  {
                      key: "magic_link",
                      label: "Registration Open (Onboarding)",
                      desc: "Sent manually via Onboarding Dispatcher.",
                  },
                  {
                      key: "rejection",
                      label: "Correction Required (Rejection)",
                      desc: "Sent when coordinators reject name/slips.",
                  },
                  {
                      key: "confirmation",
                      label: "Seat Confirmation Details",
                      desc: "Sent after seating and session allocations.",
                  },
                  {
                      key: "in_absentia",
                      label: "In Absentia Notification",
                      desc: "Sent manually to in-absentia candidates.",
                  },
              ]
              : [
                  {
                      key: "academic_staff_magic_link",
                      label: "Staff Onboarding Details",
                      desc: "Sent manually or in batch via Staff Email Dispatcher.",
                  },
                  {
                      key: "academic_staff_change_request_rejection",
                      label: "Change Request Rejection Notice",
                      desc: "Sent when exam staff rejects a staff change request.",
                  },
                  {
                      key: "academic_staff_confirmation",
                      label: "Staff Seat Confirmation Details",
                      desc: "Sent after staff seating allocation is finalized.",
                  },
              ]).map((t: any) => (<button key={t.key} type="button" onClick={() => setSelectedTemplateKey(t.key as any)} className={`w-full text-left p-3 rounded-xl border transition-all ${selectedTemplateKey === t.key
                  ? "bg-blue-600 text-white border-blue-600 shadow-md"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900"}`}>
                                        <div className="text-xs font-bold">
                                          {t.label}
                                        </div>
                                        <div className={`text-[9px] mt-1 ${selectedTemplateKey === t.key
                  ? "text-blue-100"
                  : "text-slate-500"}`}>
                                          {t.desc}
                                        </div>
                                      </button>))}
                                  </div>
                                </div>
      
                                <form onSubmit={handleUpdateTemplate} className="space-y-4">
                                  <div className="space-y-1.5">
                                    <Label htmlFor="templateSubject" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                      Email Subject Line
                                    </Label>
                                    <Input id="templateSubject" required value={templateSubject} onChange={(e: any) => setTemplateSubject(e.target.value)} placeholder="e.g. Action Required: Verification Code" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9"/>
                                  </div>
      
                                  <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg shadow flex items-center justify-center gap-1.5">
                                    {loading ? (<Loader2 className="h-4 w-4 animate-spin"/>) : ("Save Template")}
                                  </Button>
                                </form>
                              </div>
      
                              <div className="bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 p-4 rounded-xl text-[11px] space-y-1.5 mt-4">
                                <div className="font-bold uppercase tracking-wider">
                                  Interactive Visual Editing
                                </div>
                                <div>
                                  Click directly on any text inside the live preview
                                  on the right to edit the content. Your changes will
                                  be saved to the email body template.
                                </div>
                              </div>
                            </div>
      
                            {/* Right Column: Simulated Live Preview Frame */}
                            <div className="lg:col-span-8 space-y-1.5">
                              <Label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                Email Preview Editor
                              </Label>
                              <div className="w-full border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden bg-white h-[550px] flex flex-col shadow-inner">
                                <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-450"/>
                                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-450"/>
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-450"/>
                                  </div>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 py-1.5 flex flex-wrap items-center gap-1">
                                  {/* Text Formatting */}
                                  <button type="button" onClick={() => execEditorCommand("bold")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 font-bold text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Bold">
                                    B
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("italic")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 italic text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Italic">
                                    I
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("underline")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 underline text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Underline">
                                    U
                                  </button>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Color Picker */}
                                  <div className="flex items-center gap-1">
                                    <input type="color" onChange={(e: any) => execEditorCommand("foreColor", e.target.value)} className="w-6 h-6 p-0 border border-slate-300 dark:border-slate-700 rounded cursor-pointer" title="Text Color"/>
                                  </div>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Sub/Super */}
                                  <button type="button" onClick={() => execEditorCommand("superscript")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-[10px] min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Superscript">
                                    X<sup>2</sup>
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("subscript")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-[10px] min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Subscript">
                                    X<sub>2</sub>
                                  </button>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Font Size Dropdown */}
                                  <select onChange={(e: any) => execEditorCommand("fontSize", e.target.value)} className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-xs px-1.5 py-0.5 h-6 text-slate-700 dark:text-slate-300 focus:outline-none" title="Font Size" defaultValue="3">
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
                                  <button type="button" onClick={() => execEditorCommand("justifyLeft")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Align Left">
                                    ⎹═
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("justifyCenter")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Align Center">
                                    ═
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("justifyRight")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Align Right">
                                    ═⎹
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("justifyFull")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Justify">
                                    𝌆
                                  </button>
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Lists */}
                                  <button type="button" onClick={() => execEditorCommand("insertUnorderedList")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Bullet List">
                                    •=
                                  </button>
                                  <button type="button" onClick={() => execEditorCommand("insertOrderedList")} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-700 dark:text-slate-300 text-xs min-w-6 h-6 flex items-center justify-center border border-slate-300 dark:border-slate-700" title="Numbered List">
                                    1=
                                  </button>
      
                                  <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"/>
      
                                  {/* Insert Placeholder Dropdown */}
                                  <select onChange={(e: any) => {
              if (e.target.value) {
                  insertPlaceholderAtCursor(e.target.value);
                  e.target.value = ""; // reset dropdown
              }
          }} className="bg-blue-50 dark:bg-blue-950 border border-blue-300 dark:border-blue-700 rounded text-[10px] px-1.5 py-0.5 h-6 text-blue-700 dark:text-blue-300 font-bold focus:outline-none" title="Insert Placeholder" defaultValue="">
                                    <option value="" disabled>Insert Placeholder</option>
                                    {selectedTemplateKey?.startsWith("pass_page_") ? (<>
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
                                      </>) : emailConfigTarget === "staff" || selectedTemplateKey?.startsWith("academic_staff_") ? (<>
                                        <option value="{{staff_name}}">Staff Name</option>
                                        <option value="{{upf_no}}">UPF Number</option>
                                        <option value="{{nic_no}}">NIC Number</option>
                                        <option value="{{designation}}">Designation</option>
                                        <option value="{{faculty}}">Faculty</option>
                                        <option value="{{session_number}}">Session Number</option>
                                        <option value="{{seat_number}}">Seat Number</option>
                                        <option value="{{seating_location}}">Seating Location</option>
                                        <option value="{{seating_table}}">Seating Table</option>
                                        <option value="{{procession}}">Procession</option>
                                        <option value="{{magic_link_url}}">Magic Link URL</option>
                                        <option value="{{rejection_reason}}">Rejection Reason</option>
                                      </>) : (<>
                                        <option value="{{student_name}}">Student Name</option>
                                        <option value="{{registration_no}}">Registration No</option>
                                        <option value="{{index_no}}">Index No</option>
                                        <option value="{{seat_number}}">Seat Number</option>
                                        <option value="{{session_number}}">Session Number</option>
                                        <option value="{{session_date}}">Session Date</option>
                                        <option value="{{session_time}}">Session Time</option>
                                        <option value="{{magic_link_url}}">Magic Link URL</option>
                                        <option value="{{session_details_table}}">Session Details Table</option>
                                        <option value="{{rejection_reason}}">Rejection Reason</option>
                                      </>)}
                                  </select>
                                </div>
                                <iframe ref={iframeRef} title="Email Live Preview" srcDoc={initialTemplateBody} onLoad={handleIframeLoad} className="w-full flex-1 border-0 bg-white" sandbox="allow-same-origin"/>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
    </>
  );
}
