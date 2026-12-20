"use client";
import { sitePath } from "@/sitePath";
import {useState,useEffect} from "react";
import {readDemo} from "@/demo";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GraduationCap, CheckCircle2, AlertCircle, Search, Calendar, Award, User, ArrowLeft, ShieldCheck, IdCard } from 'lucide-react';

import { formatDateDDMMYYYY } from '@/lib/utils';

function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return "st";
    case 2: return "nd";
    case 3: return "rd";
    default: return "th";
  }
}

function formatEnglishDate(dateVal: Date | string | null): string {
  if (!dateVal) return 'N/A';
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return 'N/A';
  const day = date.getUTCDate();
  const suffix = getOrdinalSuffix(day);
  const month = date.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
  const year = date.getUTCFullYear();
  return `${day}${suffix} ${month} ${year}`;
}

/**
 * This page is public. Certificate numbers are sequential, so the page must not
 * expose a full identity document number for anyone who enumerates them.
 */
function maskIdNumber(value: string | null | undefined): string {
  if (!value) return 'N/A';
  const trimmed = String(value).trim();
  if (trimmed.length <= 4) return '****';
  return `${'*'.repeat(trimmed.length - 4)}${trimmed.slice(-4)}`;
}

export default function VerifyPage() {
  const [cert,setCert] = useState("");
  useEffect(()=>setCert(new URLSearchParams(location.search).get("cert") || ""),[]);
  const student = cert && readDemo().students.find((row:any)=>row.certificate_number===cert.trim() && row.verification_status==="Approved");
  const searched = Boolean(cert);
  const error = searched && !student ? "No matching demo certificate. Try 20260001." : null;
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-lg">
        
        {/* Header Branding */}
        <div className="text-center mb-6 flex flex-col items-center">
          <img
            src={sitePath("/templates/RUSL.png")}
            alt="Rajarata University Emblem"
            className="h-14 sm:h-16 w-auto object-contain mb-3"
          />
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Rajarata University of Sri Lanka
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1 dark:text-slate-400">
            Demo Convocation Registry
          </p>
        </div>

        {searched ? (
          <div className="space-y-4">
            {student ? (
              /* Verification Success Card */
              <Card className="border-emerald-200 dark:border-emerald-950 bg-white dark:bg-slate-900/40 backdrop-blur-md rounded-2xl shadow-lg shadow-emerald-500/5 overflow-hidden">
                <div className="bg-emerald-500/10 border-b border-emerald-100 dark:border-emerald-900 p-4 sm:p-5 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                    <CheckCircle2 className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                      Demo Certificate Match
                    </h2>
                    <p className="text-xs text-emerald-600 dark:text-emerald-500/80 font-medium">
                      Fictional record · No academic credential has been verified
                    </p>
                  </div>
                </div>

                <CardContent className="p-6 space-y-4">
                  {/* Unified Information Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Graduand Name Section */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40 sm:col-span-2">
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        Graduand Name
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug tracking-tight">
                        {student.full_name}
                      </h3>
                    </div>

                    {/* Degree Section */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40 sm:col-span-2">
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        <Award className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        Degree Conferred
                      </div>
                      <p className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-200 leading-snug">
                        {student.degree_name}
                      </p>
                    </div>

                    {/* Certificate Number */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        <ShieldCheck className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        Certificate No.
                      </div>
                      <span className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200">
                        {student.certificate_number}
                      </span>
                    </div>

                    {/* ID Number */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        <IdCard className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        ID Number
                      </div>
                      <span className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200">
                        {maskIdNumber(student.nic_no)}
                      </span>
                    </div>

                    {/* Effective Date */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        Effective Date
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {formatDateDDMMYYYY(student.effective_date)}
                      </span>
                    </div>

                    {/* Graduation Date */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        <GraduationCap className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        Graduation Date
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {formatDateDDMMYYYY(student.graduation_date)}
                      </span>
                    </div>
                  </div>

                  {/* Disclaimer Message inside the Card */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 text-center">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-relaxed">
                      This verification does not constitute an official verification letter.
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                      Sample data only. This record has no official standing.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Verification Failed Card */
              <Card className="border-red-200 dark:border-red-950 bg-white dark:bg-slate-900/40 backdrop-blur-md rounded-2xl shadow-lg shadow-red-500/5">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400 flex items-center justify-center">
                    <AlertCircle className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold text-red-800 dark:text-red-400 uppercase tracking-wider">
                      Verification Failed
                    </CardTitle>
                    <CardDescription className="text-xs text-red-600 dark:text-red-500/80">
                      No matching certificate record discovered
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                  {error}
                </CardContent>
              </Card>
            )}

            <div className="text-center">
              <a href={sitePath("/verify/")} className="inline-flex items-center justify-center rounded-xl font-bold gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 transition-colors text-sm text-slate-800 dark:text-slate-200">
                <ArrowLeft className="h-4 w-4" />
                Verify Another Certificate
              </a>
            </div>
          </div>
        ) : (
          /* Search Form Card */
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 backdrop-blur-md rounded-2xl shadow-lg overflow-hidden">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <CardTitle className="text-base font-black text-slate-800 dark:text-white">
                  Credential Search
                </CardTitle>
              </div>
              <CardDescription className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                Enter the Certificate Number printed on the top-right of the certificate back page to check validity.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form method="get" className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="certNo" className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Certificate Number
                  </Label>
                  <Input
                    id="certNo"
                    name="cert"
                    type="text"
                    placeholder="Try 20260001"
                    required
                    className="rounded-xl border-slate-200 dark:border-slate-800 focus-visible:ring-blue-500 focus-visible:border-blue-500 font-semibold uppercase tracking-wider"
                  />
                </div>
                <Button type="submit" className="w-full rounded-xl font-black bg-blue-600 hover:bg-blue-700 text-white gap-2">
                  <Search className="h-4.5 w-4.5" />
                  Verify Credential
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

      </div>
    </main>
  );
}

