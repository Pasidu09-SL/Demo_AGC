'use client';

import { sitePath } from "@/sitePath";
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Calendar,
  Clock,
  ShieldCheck,
  Award,
  Upload,
  Layers,
  FileText,
  Edit3,
  Download,
  BarChart3,
  Users,
  Mail,
  CheckCircle2,
  IdCard,
  Database,
  ArrowRight,
  Code,
  Search,
  Check,
  UserCheck,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  Activity,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { developmentTeam } from '@/config/team';

interface AdminLandingPageProps {
  staffUser: any;
  degreesCount: number;
  activeConvocationYear: string;
  totalStudentsCount?: number;
  totalStaffCount?: number;
  lastBackupTime?: string;
  isStudentRegOpen?: boolean;
  isStaffRegOpen?: boolean;
  onNavigateTab: (tab: string, subTab?: string) => void;
  onOpenDevCredits: () => void;
  onOpenCommandPalette: () => void;
}

const SUB_GREETINGS = [
  "Welcome back to the Administrative Graduation Portal.",
  "Ready to coordinate upcoming convocation activities?",
  "Here's your university operation overview for today.",
  "Wishing you a smooth and productive management session.",
  "What would you like to handle today?",
  "Streamline student records, seating, and certificate workflows effortlessly.",
];

export function AdminLandingPage({
  staffUser,
  degreesCount,
  activeConvocationYear,
  totalStudentsCount,
  totalStaffCount,
  lastBackupTime,
  isStudentRegOpen,
  isStaffRegOpen,
  onNavigateTab,
  onOpenDevCredits,
  onOpenCommandPalette,
}: AdminLandingPageProps) {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Time-aware dynamic greeting (always time-dependent, e.g. Good morning / Good afternoon / Good evening)
  const greetingInfo = useMemo(() => {
    if (!currentTime) return { greeting: "Good morning", subGreeting: SUB_GREETINGS[0], period: "morning" };
    const hour = currentTime.getHours();

    let greeting = "Good morning";
    let period = "morning";
    if (hour >= 12 && hour < 17) {
      greeting = "Good afternoon";
      period = "afternoon";
    } else if (hour >= 17) {
      greeting = "Good evening";
      period = "evening";
    }

    // Pick sub greeting based on day of year to keep it consistent per day but varied
    const dayOfYear = Math.floor(
      (currentTime.getTime() - new Date(currentTime.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
    );
    const subGreeting = SUB_GREETINGS[dayOfYear % SUB_GREETINGS.length];

    return { greeting, subGreeting, period };
  }, [currentTime]);

  const formattedDate = useMemo(() => {
    if (!currentTime) return "";
    return currentTime.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, [currentTime]);

  const formattedTime = useMemo(() => {
    if (!currentTime) return "";
    return currentTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  }, [currentTime]);

  const userName = staffUser?.name || staffUser?.username || "Administrator";
  const userRole = staffUser?.role || "Exam Division Staff";
  const isAdmin = userRole === "Administrator";

  // Navigation module groups
  const cohortModules = [
    {
      id: "degrees",
      title: "Course / Degree Manager",
      desc: "Configure degree programs, codes, Sinhala/Tamil titles & durations",
      icon: Award,
      color: "from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50",
      badge: `${degreesCount} Degrees`,
    },
    {
      id: "timeline",
      title: "Timeline Control",
      desc: "Open and close self-service student registration windows",
      icon: Calendar,
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50",
    },
    {
      id: "session_allocation",
      title: "Session Allocation",
      desc: "Set convocation session schedules, venues, and time slots",
      icon: Clock,
      color: "from-purple-500/20 to-pink-500/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50",
    },
    {
      id: "cert_layout",
      title: "Certificate Layout Manager",
      desc: "Adjust printable degree certificate layout, text preambles & signatures",
      icon: FileText,
      color: "from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50",
    },
    {
      id: "pass_layout",
      title: "Student Pass Layout Editor",
      desc: "Customize entry pass design, guidelines, and hall regulations",
      icon: Edit3,
      color: "from-sky-500/20 to-cyan-500/20 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-900/50",
    },
    {
      id: "statistics",
      title: "Cohort Demographics & Stats",
      desc: "Analyze gender ratios, degree breakdowns, and attendance metrics",
      icon: BarChart3,
      color: "from-indigo-500/20 to-violet-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50",
    },
  ];

  const studentModules = [
    {
      id: "ingest",
      title: "Student Onboarding",
      desc: "Import master student datasets via Excel/CSV sheets",
      icon: Upload,
      color: "from-blue-500/20 to-cyan-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50",
    },
    {
      id: "dispatch",
      title: "Email Dispatcher",
      desc: "Dispatch magic authentication links and confirmation updates",
      icon: Mail,
      color: "from-violet-500/20 to-purple-500/20 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-900/50",
    },
    {
      id: "audit",
      title: "Split Audit Center",
      desc: "Verify graduation eligibility, approve spelling edits & records",
      icon: CheckCircle2,
      color: "from-teal-500/20 to-emerald-500/20 text-teal-600 dark:text-teal-400 border-teal-200 dark:border-teal-900/50",
    },
    {
      id: "seating",
      title: "Seating Allocation",
      desc: "Execute automated seating order generation and seat assignments",
      icon: Layers,
      color: "from-rose-500/20 to-pink-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50",
    },
    {
      id: "print",
      title: "Certificate Generation",
      desc: "Batch render high-resolution official PDF degree certificates",
      icon: Download,
      color: "from-amber-500/20 to-yellow-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50",
    },
    {
      id: "student_passes",
      title: "Student Entry Passes",
      desc: "Generate and review 4-page official student entry passes",
      icon: IdCard,
      color: "from-cyan-500/20 to-blue-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-200 dark:border-cyan-900/50",
    },
    {
      id: "registry",
      title: "Student Registry",
      desc: "Filter, search, and manage registered graduands data",
      icon: Users,
      color: "from-emerald-500/20 to-green-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50",
    },
  ];

  const staffModules = [
    {
      id: "academic_staff",
      subTab: "import",
      title: "Staff Onboarding",
      desc: "Import academic staff rosters and assign faculty designations",
      icon: Upload,
      color: "from-indigo-500/20 to-blue-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50",
    },
    {
      id: "academic_staff",
      subTab: "dispatch",
      title: "Staff Email Dispatcher",
      desc: "Send magic login tokens and seating passes to academic staff",
      icon: Mail,
      color: "from-purple-500/20 to-violet-500/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50",
    },
    {
      id: "academic_staff",
      subTab: "change_requests",
      title: "Staff Audit Center",
      desc: "Audit staff profile update requests and attendance confirmations",
      icon: UserCheck,
      color: "from-teal-500/20 to-emerald-500/20 text-teal-600 dark:text-teal-400 border-teal-200 dark:border-teal-900/50",
    },
    {
      id: "academic_staff",
      subTab: "seating",
      title: "Staff Seating Order",
      desc: "Manage academic staff procession seating order and seat numbers",
      icon: Layers,
      color: "from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50",
    },
    {
      id: "academic_staff",
      subTab: "directory",
      title: "Staff Registry Directory",
      desc: "Browse comprehensive directory of verified academic staff",
      icon: Users,
      color: "from-blue-500/20 to-sky-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50",
    },
  ];

  const adminModules = [
    {
      id: "accounts",
      title: "Account Management",
      desc: "Manage administrator & staff user credentials, roles, and access",
      icon: ShieldCheck,
      color: "from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50",
    },
    {
      id: "db_maintenance",
      title: "Database Management",
      desc: "Perform snapshot backups, table cleanup, and schema maintenance",
      icon: Database,
      color: "from-rose-500/20 to-red-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50",
    },
    {
      id: "audit_logs",
      title: "System Audit Logs",
      desc: "Inspect immutable system events, login attempts & operational history",
      icon: Clock,
      color: "from-amber-500/20 to-yellow-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50",
    },
    {
      id: "email_templates",
      title: "Email Configurations",
      desc: "Customize HTML email templates, subject lines & SMTP settings",
      icon: Edit3,
      color: "from-purple-500/20 to-violet-500/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50",
    },
  ];

  return (
    <div className="space-y-8 pb-12 max-w-7xl mx-auto">
      {/* Dynamic Hero Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={{ willChange: 'transform, opacity' }}
        className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 md:p-10 shadow-2xl shadow-blue-950/20"
      >
        {/* Decorative Background Glow */}
        <div className="absolute -left-16 -bottom-16 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            {/* Top Left Badges Row: Role, Active Convocation Year, Student Reg Status, Staff Reg Status */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-300 border border-blue-400/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                {userRole}
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Active Convocation: {activeConvocationYear || "Current"}
              </Badge>

              {/* Student Registration Status Badge */}
              {isStudentRegOpen ? (
                <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  Student Reg: OPEN
                </Badge>
              ) : (
                <Badge className="bg-rose-500/20 text-rose-300 border border-rose-400/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-rose-500"></span>
                  Student Reg: CLOSED
                </Badge>
              )}

              {/* Staff Registration Status Badge */}
              {isStaffRegOpen ? (
                <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  Staff Reg: OPEN
                </Badge>
              ) : (
                <Badge className="bg-rose-500/20 text-rose-300 border border-rose-400/30 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-rose-500"></span>
                  Staff Reg: CLOSED
                </Badge>
              )}
            </div>

            {/* Dynamic Greeting Heading */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {greetingInfo.greeting},{" "}
              <span className="bg-gradient-to-r from-blue-200 via-sky-200 to-indigo-100 bg-clip-text text-transparent">
                {userName}
                <br />
              </span>
              👋
            </h1>

            <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
              {greetingInfo.subGreeting}
            </p>

            {/* Quick Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={onOpenCommandPalette}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md text-xs font-bold rounded-xl px-4 py-2.5 h-auto transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Search className="h-4 w-4 text-blue-300" />
                <span>Quick Navigation</span>
                <kbd className="hidden sm:inline-block ml-1.5 px-1.5 py-0.5 bg-black/30 border border-white/20 rounded text-[10px] font-mono text-slate-300">
                  CTRL K
                </kbd>
              </Button>
              {/*<Button
                type="button"
                onClick={onOpenDevCredits}
                className="bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/30 text-xs font-bold rounded-xl px-4 py-2.5 h-auto transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
              >
                <Code className="h-4 w-4" />
                <span>Developer Team Details</span>
              </Button>*/}
            </div>
          </div>

          {/* Right Side Section: Enlarged University Emblem Logo + Live Date & Time Section Underneath */}
          <div className="flex flex-col items-center justify-center shrink-0 self-center md:self-auto bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:min-w-[240px] md:min-w-[260px] shadow-2xl space-y-4">
            {/* Enlarged University Emblem Logo */}
            <div className="relative group p-3.5 bg-white/10 dark:bg-white/15 rounded-2xl border border-white/20 shadow-xl backdrop-blur-md flex items-center justify-center">
              <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-3xl blur-md pointer-events-none group-hover:opacity-100 transition-opacity" />
              <img
                src={sitePath("/templates/RUSL.png")}
                alt="Rajarata University Emblem"
                className="h-24 sm:h-28 md:h-32 w-auto object-contain relative z-10 drop-shadow-md"
              />
            </div>

            {/* Live Date & Time Section Underneath Logo */}
            <div className="text-center space-y-1 w-full pt-2 border-t border-white/10">
              <div className="text-base sm:text-lg font-black text-white font-mono tracking-wider drop-shadow-sm">
                {formattedTime || "--:--:--"}
              </div>
              <div className="text-xs font-semibold text-slate-300">
                {formattedDate || "Loading date..."}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Admin Only System Statistics Section */}
      {isAdmin && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
          style={{ willChange: 'transform, opacity' }}
          className="space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  System Statistics & Operational Analytics
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Real-time administrative metrics and operational health indicators
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat Card 1: Configured Programs */}
            <div className="group relative bg-white dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs transition-all overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Degree Programs
                </span>
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <Award className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {degreesCount}
                </span>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Configured programs across faculties
              </p>
            </div>

            {/* Stat Card 2: Student Records */}
            <div className="group relative bg-white dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs transition-all overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Graduand Records
                </span>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {totalStudentsCount !== undefined ? totalStudentsCount : "--"}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Loaded
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Onboarded student graduands
              </p>
            </div>

            {/* Stat Card 3: Academic Staff */}
            <div className="group relative bg-white dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs transition-all overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Academic Staff
                </span>
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  <UserCheck className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {totalStaffCount !== undefined ? totalStaffCount : "--"}
                </span>
                <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                  Members
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Registered academic staff procession
              </p>
            </div>

            {/* Stat Card 4: Last Database Backup */}
            <div className="group relative bg-white dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs transition-all overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Last Database Backup
                </span>
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <Database className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
                  {lastBackupTime || formattedDate || "Daily Auto Snapshot"}
                </span>
              </div>
              <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block"></span>
                Snapshot & schema secured
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Navigation Portal Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              Portal Workspace Directory
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select a section below to switch directly to your required administrative workspace
            </p>
          </div>
        </div>

        {/* 1. Cohort & Convocation Configuration */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Award className="h-3.5 w-3.5 text-blue-500" />
            <span>Cohort & Convocation Management</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cohortModules.map((item) => {
              const IconComp = item.icon;
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -3, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  onClick={() => onNavigateTab(item.id)}
                  className="group relative bg-white dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 rounded-2xl p-5 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-br border ${item.color}`}>
                        <IconComp className="h-5 w-5" />
                      </div>
                      {item.badge && (
                        <Badge variant="outline" className="text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800">
                          {item.badge}
                        </Badge>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center justify-between">
                        <span>{item.title}</span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 opacity-80 group-hover:opacity-100 transition-opacity">
                    <span>Open Workspace</span>
                    <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 2. Student Management */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Users className="h-3.5 w-3.5 text-emerald-500" />
            <span>Student Management</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {studentModules.map((item) => {
              const IconComp = item.icon;
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -3, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  onClick={() => onNavigateTab(item.id)}
                  className="group relative bg-white dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 rounded-2xl p-5 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className={`p-3 rounded-xl bg-gradient-to-br border w-fit ${item.color}`}>
                      <IconComp className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 opacity-80 group-hover:opacity-100 transition-opacity">
                    <span>Open Workspace</span>
                    <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 3. Academic Staff Management */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
            <span>Academic Staff Management</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staffModules.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <motion.div
                  key={`${item.id}-${item.subTab || idx}`}
                  whileHover={{ y: -3, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  onClick={() => onNavigateTab(item.id, item.subTab)}
                  className="group relative bg-white dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 rounded-2xl p-5 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className={`p-3 rounded-xl bg-gradient-to-br border w-fit ${item.color}`}>
                      <IconComp className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 opacity-80 group-hover:opacity-100 transition-opacity">
                    <span>Open Workspace</span>
                    <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 4. Administration & Security Controls */}
        {isAdmin && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
              <span>Administrative System Controls</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {adminModules.map((item) => {
                const IconComp = item.icon;
                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -3, scale: 1.01 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    onClick={() => onNavigateTab(item.id)}
                    className="group relative bg-white dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 rounded-2xl p-5 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-br border w-fit ${item.color}`}>
                        <IconComp className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 opacity-80 group-hover:opacity-100 transition-opacity">
                      <span>Open Workspace</span>
                      <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Embedded Developer Details Showcase Section */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={{ willChange: 'transform, opacity' }}
        className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/80 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Code className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Meet The Development Team
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Architected & engineered for the Exam Division, Rajarata University of Sri Lanka
            </p>
          </div>
        </div>

        {/* Developer Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {developmentTeam.map((member) => {
            const initials = member.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={member.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 p-5 hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all hover:shadow-md"
              >
                <div>
                  <div className="flex items-start gap-3.5 mb-4">
                    {member.avatar && !imgErrors[member.name] ? (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [member.name]: true }))
                        }
                        className="h-12 w-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shadow-xs shrink-0"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                        {member.name}
                      </h3>
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {/* Contributions Tags */}
                  
                </div>

                {/* Direct Connect Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400">Contact</span>
                  <div className="flex items-center gap-1.5">
                    {member.github && (
                      <a
                        href={member.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                        title="GitHub Profile"
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                        </svg>
                      </a>
                    )}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                        title="LinkedIn Profile"
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" clipRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764 0-.973.784-1.763 1.75-1.763s1.75.79 1.75 1.763c0 .974-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                      </a>
                    )}
                    {member.email && (
                      <a
                        href={`mailto:${member.email}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                        title="Send Email"
                      >
                        <Mail className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
