// Extracted from src/app/admin/page.tsx (AdminDashboard) - tab: accounts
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
import { Table } from "@/components/ui/table";
import { TableBody } from "@/components/ui/table";
import { TableCell } from "@/components/ui/table";
import { TableHead } from "@/components/ui/table";
import { TableHeader } from "@/components/ui/table";
import { TableRow } from "@/components/ui/table";

export interface AdminTabAccountsProps {
  activeTab: | "dashboard" | "degrees" | "ingest" | "timeline" | "audit" | "seating" | "print" | "accounts" | "email_templates" | "registry" | "audit_logs" | "db_maintenance" | "dispatch" | "cert_layout" | "pass_layout" | "session_allocation" | "student_passes" | "statistics" | "academic_staff";
  handleCreateStaff: any;
  handleDeleteStaff: any;
  handleToggleStaffStatus: any;
  loading: boolean;
  newStaffConfirmPassword: string;
  newStaffEmail: string;
  newStaffName: string;
  newStaffPassword: string;
  newStaffRole: "Staff" | "Administrator";
  newStaffUsername: string;
  setNewStaffConfirmPassword: React.Dispatch<React.SetStateAction<string>>;
  setNewStaffEmail: React.Dispatch<React.SetStateAction<string>>;
  setNewStaffName: React.Dispatch<React.SetStateAction<string>>;
  setNewStaffPassword: React.Dispatch<React.SetStateAction<string>>;
  setNewStaffRole: React.Dispatch<React.SetStateAction<"Staff" | "Administrator">>;
  setNewStaffUsername: React.Dispatch<React.SetStateAction<string>>;
  staffList: any;
  staffUser: any;
}

export function AdminTabAccounts({
  activeTab,
  handleCreateStaff,
  handleDeleteStaff,
  handleToggleStaffStatus,
  loading,
  newStaffConfirmPassword,
  newStaffEmail,
  newStaffName,
  newStaffPassword,
  newStaffRole,
  newStaffUsername,
  setNewStaffConfirmPassword,
  setNewStaffEmail,
  setNewStaffName,
  setNewStaffPassword,
  setNewStaffRole,
  setNewStaffUsername,
  staffList,
  staffUser,
}: AdminTabAccountsProps) {
  return (
    <>
      <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Column 1: Add Account & Database backup */}
                      <div className="lg:col-span-1 space-y-6">
                        {/* Form to Add Account */}
                        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
                          <CardHeader>
                            <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                              <span>Create User Account</span>
                              <InfoTooltip content="Register new staff or admin users who will have access to the dashboard."/>
                            </CardTitle>
                            <CardDescription className="text-[11px] text-slate-500">
                              Register new staff members or administrators.
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <form onSubmit={handleCreateStaff} className="space-y-4">
                              <div className="space-y-1.5">
                                <Label htmlFor="newStaffName" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                  Full Name
                                </Label>
                                <Input id="newStaffName" required value={newStaffName} onChange={(e: any) => setNewStaffName(e.target.value)} placeholder="e.g. John Doe" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"/>
                              </div>
      
                              <div className="space-y-1.5">
                                <Label htmlFor="newStaffUsername" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                  Username
                                </Label>
                                <Input id="newStaffUsername" required value={newStaffUsername} onChange={(e: any) => setNewStaffUsername(e.target.value)} placeholder="e.g. johnd" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"/>
                              </div>
      
                              <div className="space-y-1.5">
                                <Label htmlFor="newStaffEmail" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                  Email Address
                                </Label>
                                <Input id="newStaffEmail" required type="email" value={newStaffEmail} onChange={(e: any) => setNewStaffEmail(e.target.value)} placeholder="e.g. john@rjt.ac.lk" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"/>
                              </div>
      
                              <div className="space-y-1.5">
                                <Label htmlFor="newStaffPassword" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                  Password
                                </Label>
                                <Input id="newStaffPassword" required type="password" value={newStaffPassword} onChange={(e: any) => setNewStaffPassword(e.target.value)} placeholder="••••••••" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"/>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight">
                                  Must be at least 6 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.
                                </p>
                              </div>
      
                              <div className="space-y-1.5">
                                <Label htmlFor="newStaffConfirmPassword" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                  Confirm Password
                                </Label>
                                <Input id="newStaffConfirmPassword" required type="password" value={newStaffConfirmPassword} onChange={(e: any) => setNewStaffConfirmPassword(e.target.value)} placeholder="••••••••" className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"/>
                              </div>
      
                              <div className="space-y-1.5">
                                <Label htmlFor="newStaffRole" className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                  Role
                                </Label>
                                <select id="newStaffRole" value={newStaffRole} onChange={(e: any) => setNewStaffRole(e.target.value as any)} className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-300 px-3 py-2 rounded-lg focus:outline-none h-9">
                                  <option value="Staff">Staff</option>
                                  <option value="Administrator">Administrator</option>
                                </select>
                              </div>
      
                              <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg mt-2 shadow">
                                {loading ? (<Loader2 className="h-4 w-4 animate-spin mx-auto text-white"/>) : ("Create Account")}
                              </Button>
                            </form>
                          </CardContent>
                        </Card>
                      </div>
      
                      {/* Column 2 & 3: Table displaying staff list */}
                      <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl lg:col-span-2 shadow-sm self-start">
                        <CardHeader>
                          <CardTitle className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                            <span>Administrative Staff Registry</span>
                            <InfoTooltip content="List of active system administrators and staff. You can toggle their account status or delete them."/>
                          </CardTitle>
                          <CardDescription className="text-[11px] text-slate-500">
                            Currently configured system accounts.
                          </CardDescription>
                        </CardHeader>
                        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4 ">
                          <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
                            <Table className="text-xs">
                              <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                                <TableRow className="border-b border-slate-200 dark:border-slate-900">
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Full Name
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Username
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Email
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Role
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3">
                                    Status
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-right">
                                    Created Date
                                  </TableHead>
                                  <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-right">
                                    Actions
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody className="divide-y divide-slate-100 dark:divide-slate-900 font-medium">
                                {staffList.length === 0 ? (<TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                                      No staff members found.
                                    </TableCell>
                                  </TableRow>) : (staffList.map((staff: any) => (<TableRow key={staff.id} className="border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors">
                                      <TableCell className="px-4 py-2.5 text-slate-800 dark:text-white font-bold">
                                        {staff.name}
                                      </TableCell>
                                      <TableCell className="px-4 py-2.5 text-slate-900 dark:text-white font-mono">
                                        {staff.username}
                                      </TableCell>
                                      <TableCell className="px-4 py-2.5 text-slate-800 dark:text-slate-500">
                                        {staff.email || "-"}
                                      </TableCell>
                                      <TableCell className="px-4 py-2.5">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${staff.role === "Administrator"
                  ? "bg-purple-500/10 text-purple-650 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20"
                  : "bg-slate-500/10 text-slate-650 dark:text-slate-400 border border-slate-200 dark:border-slate-800"}`}>
                                          {staff.role}
                                        </span>
                                      </TableCell>
                                      <TableCell className="px-4 py-2.5">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${staff.status === "Active"
                  ? "bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20"
                  : "bg-red-500/10 text-red-650 dark:text-red-400 border border-red-200 dark:border-red-500/20"}`}>
                                          {staff.status || "Active"}
                                        </span>
                                      </TableCell>
                                      <TableCell className="px-4 py-2.5 text-right text-slate-500">
                                        {new Date(staff.created_at).toLocaleDateString()}
                                      </TableCell>
                                      <TableCell className="px-4 py-2.5 text-right space-x-2">
                                        <Button variant="outline" size="xs" onClick={() => handleToggleStaffStatus(staff.id, staff.username, staff.status)} disabled={staff.username === staffUser?.username} className="h-7 text-[10px] rounded-lg px-2">
                                          {staff.status === "Disabled"
                  ? "Resume"
                  : "Pause"}
                                        </Button>
                                        <Button variant="outline" size="xs" onClick={() => handleDeleteStaff(staff.id, staff.username)} disabled={staff.username === staffUser?.username} className="h-7 text-[10px] text-red-600 hover:text-red-700 dark:text-red-400 border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg px-2">
                                          Delete
                                        </Button>
                                      </TableCell>
                                    </TableRow>)))}
                              </TableBody>
                            </Table>
                          </CardContent>
                        </div>
                      </Card>
                    </div>
                  </div>
    </>
  );
}
