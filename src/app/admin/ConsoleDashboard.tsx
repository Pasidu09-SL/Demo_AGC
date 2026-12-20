"use client";

import { sitePath } from "@/sitePath";
import {demoAdmin, demoStaff, demoFetch} from "@/demo";
import React, { useEffect, useState, useRef } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { ThemeToggle } from "@/components/ThemeToggle";
import dynamic from "next/dynamic";
import {
  GraduationCap,
  Plus,
  Upload,
  Check,
  X,
  XCircle,
  ShieldAlert,
  Loader2,
  Calendar,
  Clock,
  ArrowRight,
  UserCheck,
  Trash2,
  Search,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  FileText,
  IdCard,
  LogOut,
  Edit,
  Mail,
  Eye,
  EyeOff,
  Info,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Users,
  Award,
  BarChart3,
  Edit3,
  ShieldCheck,
  Database,
  Sun,
  RotateCw,
  ExternalLink,
  Layers,
  LayoutDashboard,
} from "lucide-react";
import * as XLSX from "xlsx";
import { useRouter } from "next/navigation";
import { validatePasswordStrength } from "@/utils/validation";
import { sanitizeErrorMessage } from "@/utils/errorSanitizer";
import { CommandPalette, CommandPaletteTabItem, CommandPaletteActionItem } from "@/components/CommandPalette";
import { BatchProgressOverlay } from "@/components/BatchProgressOverlay";

const DeveloperCredits = dynamic(
  () => import("@/components/DeveloperCredits").then((mod) => mod.DeveloperCredits),
  { ssr: false }
);

const AdminLandingPage = dynamic(
  () => import("@/components/AdminLandingPage").then((mod) => mod.AdminLandingPage),
  {
    loading: () => (
      <div className="flex items-center justify-center p-12 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading Portal Overview...
      </div>
    ),
    ssr: false,
  }
);

const AcademicStaffAdminManager = dynamic(
  () => import("@/components/AcademicStaffAdminManager").then((mod) => mod.AcademicStaffAdminManager),
  {
    loading: () => (
      <div className="flex items-center justify-center p-12 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading Academic Staff Manager...
      </div>
    ),
    ssr: false,
  }
);

import {
  InfoTooltip,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  TabStopPosition,
  TabStopType,
  LeaderType,
  Table as DocxTable,
  TableRow as DocxTableRow,
  TableCell as DocxTableCell,
  WidthType,
  BorderStyle,
  VerticalAlign,
} from "docx";
import { AdminTabAcademicStaff } from "@/features/admin/tabs/AdminTabAcademicStaff";
import type {
  AcademicStaff,
  CertificateLayout,
  ConvocationSession,
  Degree,
  Faculty,
  RegistrationWindow,
  Staff,
  StaffRegistrationWindow,
  Student,
  StudentWithDegree,
} from "@/types/database";
import { AdminTabAccounts } from "@/features/admin/tabs/AdminTabAccounts";
import { AdminTabAudit } from "@/features/admin/tabs/AdminTabAudit";
import { AdminTabAuditLogs } from "@/features/admin/tabs/AdminTabAuditLogs";
import { AdminTabCertLayout } from "@/features/admin/tabs/AdminTabCertLayout";
import { AdminTabDashboard } from "@/features/admin/tabs/AdminTabDashboard";
import { AdminTabDbMaintenance } from "@/features/admin/tabs/AdminTabDbMaintenance";
import { AdminTabDegrees } from "@/features/admin/tabs/AdminTabDegrees";
import { AdminTabDispatch } from "@/features/admin/tabs/AdminTabDispatch";
import { AdminTabEmailTemplates } from "@/features/admin/tabs/AdminTabEmailTemplates";
import { AdminTabIngest } from "@/features/admin/tabs/AdminTabIngest";
import { AdminTabPassLayout } from "@/features/admin/tabs/AdminTabPassLayout";
import { AdminTabPrint } from "@/features/admin/tabs/AdminTabPrint";
import { AdminTabRegistry } from "@/features/admin/tabs/AdminTabRegistry";
import { AdminTabSeating } from "@/features/admin/tabs/AdminTabSeating";
import { AdminTabSessionAllocation } from "@/features/admin/tabs/AdminTabSessionAllocation";
import { AdminTabStatistics } from "@/features/admin/tabs/AdminTabStatistics";
import { AdminTabStudentPasses } from "@/features/admin/tabs/AdminTabStudentPasses";
import { AdminTabTimeline } from "@/features/admin/tabs/AdminTabTimeline";

const wrapPlaceholdersInHtml = (htmlStr: string) => {
  if (typeof window === "undefined" || !htmlStr) return htmlStr;
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlStr, "text/html");

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue || "";
      if (text.includes("{{") && text.includes("}}")) {
        const parent = node.parentNode;
        if (
          parent &&
          parent.nodeName !== "SCRIPT" &&
          parent.nodeName !== "STYLE"
        ) {
          const tempDiv = document.createElement("div");
          tempDiv.innerHTML = text.replace(
            /\{\{([a-zA-Z0-9_]+)\}\}/g,
            (match, name) => {
              return `<span class="variable-badge" contenteditable="false" style="background: rgba(37, 99, 235, 0.1); color: #2563eb; border: 1px solid rgba(37, 99, 235, 0.2); padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 12px; font-weight: bold; pointer-events: none; user-select: none; display: inline-block;">{{${name}}}</span>`;
            },
          );

          while (tempDiv.firstChild) {
            parent.insertBefore(tempDiv.firstChild, node);
          }
          parent.removeChild(node);
        }
      }
    } else {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        walk(child);
      }
    }
  };

  walk(doc.body);

  let html = "";
  if (doc.doctype) {
    html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
  }
  html += doc.documentElement.outerHTML;
  return html;
};

const unwrapPlaceholdersInHtml = (htmlStr: string) => {
  if (typeof window === "undefined" || !htmlStr) return htmlStr;
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlStr, "text/html");

  const badges = doc.querySelectorAll("span.variable-badge");
  badges.forEach((badge) => {
    const textNode = doc.createTextNode(badge.textContent || "");
    badge.parentNode?.replaceChild(textNode, badge);
  });

  let html = "";
  if (doc.doctype) {
    html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
  }
  html += doc.documentElement.outerHTML;

  // Fallback regex cleaning to ensure no leftover variable badges or browser extension tags remain in saved HTML
  html = html
    .replace(/<span[^>]*class="[^"]*variable-badge[^"]*"[^>]*>(.*?)<\/span>/gi, "$1")
    .replace(/<span[^>]*style="[^"]*background:[^"]*"[^>]*>(.*?)<\/span>/gi, "$1")
    .replace(/<grammarly-desktop-integration[^>]*>.*?<\/grammarly-desktop-integration>/gi, "")
    .replace(/<qb-highlighter[^>]*>.*?<\/qb-highlighter>/gi, "")
    .replace(/<lpop-container[^>]*>.*?<\/lpop-container>/gi, "");

  return html;
};

const downloadBlobAsDataUrl = (blob: Blob, filename: string) => {
  return new Promise<void>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        const base64data = reader.result as string;
        const a = document.createElement("a");
        a.href = base64data;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

function formatSinhalaDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";
  const year = date.getUTCFullYear();
  const monthIdx = date.getUTCMonth();
  const day = date.getUTCDate();

  const sinhalaMonths = [
    "ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජුනි",
    "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"
  ];
  return `${year} ${sinhalaMonths[monthIdx]} මස ${day} වන දින`;
}

function formatTamilDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";
  const year = date.getUTCFullYear();
  const monthIdx = date.getUTCMonth();
  const day = date.getUTCDate();

  const tamilMonths = [
    "ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்",
    "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"
  ];
  return `${year} ஆண்டு ${tamilMonths[monthIdx]} மாதம் ${day} நாள்`;
}

function formatEnglishVerbalDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";

  const daysInWords = [
    "", "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth",
    "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth", "Sixteenth", "Seventeenth", "Eighteenth", "Nineteenth", "Twentieth",
    "Twenty First", "Twenty Second", "Twenty Third", "Twenty Fourth", "Twenty Fifth", "Twenty Sixth", "Twenty Seventh", "Twenty Eighth", "Twenty Ninth", "Thirtieth",
    "Thirty First"
  ];

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const numToWords = (num: number): string => {
    if (num >= 2000 && num < 3000) {
      const tens = num % 100;
      const tensWords = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
      ];
      const doubleTensWords = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
      ];

      let yearWord = "Two Thousand";
      if (tens > 0) {
        if (tens < 20) {
          yearWord += " " + tensWords[tens];
        } else {
          const unit = tens % 10;
          yearWord += " " + doubleTensWords[Math.floor(tens / 10)] + (unit > 0 ? " " + tensWords[unit] : "");
        }
      }
      return yearWord;
    }
    return String(num);
  };

  const dayStr = daysInWords[date.getUTCDate()];
  const monthStr = months[date.getUTCMonth()];
  const yearStr = numToWords(date.getUTCFullYear());
  return `${dayStr} Day of ${monthStr} in the Year ${yearStr}`;
}

const DEFAULT_LAYOUT = {
  studentNameY: 490,
  studentNameFontSize: 26,
  degreeNameY: 405,
  degreeNameFontSize: 20,
  dateDigitalText: "15th January 2023",
  dateDigitalY: 350,
  dateVerbalText:
    "Twenty Seventh Day of July in the Year Two Thousand Twenty Three",
  dateVerbalY: 245,

  titleY: 500,
  preambleY: 482,
  preambleSiInternal:
    "මෙම විශ්වවිද්‍යාලයේ අභ්‍යන්තර අපේක්ෂකයෙකු ලෙස\nනියමිත අධ්‍යයන පාඨමාලා සහ පරීක්ෂණ සාර්ථක\nලෙස නිම කිරීමෙන් පසු මෙහි පසු පිටේ නම\nසඳහන් අය වෙත",
  preambleSiExternal:
    "මෙම විශ්වවිද්‍යාලයේ බාහිර අපේක්ෂකයෙකු ලෙස\nනියමිත අධ්‍යයන පාඨමාලා සහ පරීක්ෂණ සාර්ථක\nලෙස නිම කිරීමෙන් පසු මෙහි පසු පිටේ නම\nසඳහන් අය වෙත",
  preambleTaInternal:
    "இப்பல்கலைக்கழகத்தில் குறிப்பிட்ட உள்வாரி கற்கை\nநெறிகளையும் பரீட்சைகளையும் வெற்றிகரமாக\nநிறைவு செய்ததன் பின்னர், இச்சான்றிதழின்\nமறுபக்கத்தில் பெயர் குறிப்பிடப்பட்டுள்ளவருக்கு",
  preambleTaExternal:
    "இப்பல்கலைக்கழகத்தில் குறிப்பிட்ட வெளிவாரி கற்கை\nநெறிகளையும் பரீட்சைகளையும் வெற்றிகரமாக\nநிறைவு செய்ததன் பின்னர், இச்சான்றிதழின்\nமறுபக்கத்தில் பெயர் குறிப்பிடப்பட்டுள்ளவருக்கு",
  suffixSi: "පිරිනමන ලද බව මෙයින් සහතික කරමු.",
  suffixTa: "வழங்கப்பட்டதென இத்தால்\nஉறுதிப்படுத்துகின்றோம்.",
  dateSiLine1: "වලංගු වීමේ දිනය: 15/01/2023",
  dateSiLine2: "උපාධි ප්‍රදානෝත්සවය: 2023 ජූලි මස 27",
  dateTaLine1: "செல்லுபடியாகும் திகதி: 15/01/2023",
  dateTaLine2: "பட்டமளிப்பு விழா: 27 ஜூலை 2023",
  registrarName: "එස්.සී. හේරත් / எஸ்.சி.ஹேரத்",
  registrarTitle: "ලේඛකාධිකාරි / பதிவாளர்",
  vcName: "වෛද්‍ය පී.එච්.ජේ. පුෂ්පකුමාර / வைத்தியர் பி.எச்.ஜி.ஜே. புஷ்பகுமார",
  vcTitle: "වැඩ බලන උපකුලපති / பதில் உபவேந்தர்",
  registrarX: 99.213,
  vcX: 496.063,
  signatureY: 118,
};

function InfiniteScrollSentinel({
  onLoadMore,
  hasMore,
  currentCount,
  totalCount,
}: {
  onLoadMore: () => void;
  hasMore: boolean;
  currentCount: number;
  totalCount: number;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "250px" }
    );

    const currentSentinel = sentinelRef.current;
    if (currentSentinel) {
      observer.observe(currentSentinel);
    }

    return () => {
      if (currentSentinel) {
        observer.unobserve(currentSentinel);
      }
    };
  }, [hasMore, onLoadMore]);

  if (totalCount === 0) return null;

  return (
    <div
      ref={sentinelRef}
      className="py-3 px-4 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-900/20 rounded-b-xl"
    >
      {hasMore ? (
        <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold text-[11px]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Loading more on scroll...</span>
        </div>
      ) : (
        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium italic text-center">
          All {totalCount} records loaded
        </span>
      )}
    </div>
  );
}

const adminOnlyTabs = new Set(["accounts", "db_maintenance", "audit_logs", "email_templates"]);

export default function ConsoleDashboard({ role }: { role: "Staff" | "Administrator" }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "degrees"
    | "ingest"
    | "timeline"
    | "audit"
    | "seating"
    | "print"
    | "accounts"
    | "email_templates"
    | "registry"
    | "audit_logs"
    | "db_maintenance"
    | "dispatch"
    | "cert_layout"
    | "pass_layout"
    | "session_allocation"
    | "student_passes"
    | "statistics"
    | "academic_staff"
  >("dashboard");
  const [isDevCreditsOpen, setIsDevCreditsOpen] = useState(false);
  const [staffSubTab, setStaffSubTab] = useState<
    'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating'
  >('import');
  const [emailConfigTarget, setEmailConfigTarget] = useState<'student' | 'staff'>('student');
  const isFirstTabRender = useRef(true);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    admin: false,
    convocation: false,
    student: false,
    staff: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => {
      const isCurrentlyExpanded = prev[section];
      if (isCurrentlyExpanded) {
        return {
          admin: false,
          convocation: false,
          student: false,
          staff: false,
        };
      } else {
        return {
          admin: section === "admin",
          convocation: section === "convocation",
          student: section === "student",
          staff: section === "staff",
        };
      }
    });
  };

  // Command Palette & Batch Progress State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    currentCount: number;
    totalCount: number;
    currentItemName?: string;
    isComplete?: boolean;
    errorMsg?: string | null;
  }>({
    isOpen: false,
    title: "",
    currentCount: 0,
    totalCount: 0,
  });

  const [isStudentRegOpen, setIsStudentRegOpen] = useState<boolean>(false);
  const [isStaffRegOpen, setIsStaffRegOpen] = useState<boolean>(false);

  const fetchRegistrationStatus = async () => {
    try {
      const res = await demoFetch('/api/admin/registration-status');
      const json = await res.json();
      if (json.success) {
        setIsStudentRegOpen(json.isStudentRegOpen);
        setIsStaffRegOpen(json.isStaffRegOpen);
      }
    } catch (err) {
      console.error('Failed to fetch registration status:', err);
    }
  };

  useEffect(() => {
    fetchRegistrationStatus();
  }, [activeTab]);

  // Global shortcut listener for Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Client-side Query Caching for /api/admin/review
  const fetchCache = useRef<Record<string, { data: any; timestamp: number }>>({});
  const lastLoadedStudentsKey = useRef<string>("");
  const lastLoadedDispatcherKey = useRef<string>("");
  const lastLoadedIngestKey = useRef<string>("");
  const lastLoadedRegistryKey = useRef<string>("");

  const clearFetchCache = () => {
    fetchCache.current = {};
    lastLoadedStudentsKey.current = "";
    lastLoadedDispatcherKey.current = "";
    lastLoadedIngestKey.current = "";
    lastLoadedRegistryKey.current = "";
  };

  const customFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = (init?.method || "GET").toUpperCase();
    const url = typeof input === "string" ? input : (input instanceof URL ? input.toString() : input.url);
    const forceRefetch = init?.headers && (init.headers as Record<string, string>)['x-force-refetch'] === 'true';

    // Only cache GET requests to /api/admin/review
    if (method === "GET" && url.includes("/api/admin/review")) {
      const cached = fetchCache.current[url];
      const now = Date.now();
      if (cached && !forceRefetch && now - cached.timestamp < 300000) {
        return new Response(JSON.stringify(cached.data), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }

      let realInit = init;
      if (forceRefetch && init?.headers) {
        const { 'x-force-refetch': _, ...cleanHeaders } = init.headers as Record<string, string>;
        realInit = { ...init, headers: cleanHeaders };
      }

      const res = await demoFetch(input, realInit);
      if (res.ok) {
        const clone = res.clone();
        try {
          const json = await clone.json();
          fetchCache.current[url] = { data: json, timestamp: now };
        } catch (e) {
          // ignore
        }
      }
      return res;
    } else {
      if (method !== "GET") {
        fetchCache.current = {};
      }
      return demoFetch(input, init);
    }
  };

  const fetch = customFetch;

  // Class Normalization Helper
  const normalizeClassValue = (cls: string = "") => {
    const c = (cls || "").toLowerCase();
    if (c.includes("first")) return "First Class";
    if (
      c.includes("upper") ||
      c.includes("second class (upper") ||
      c.includes("second class upper") ||
      c.includes("second division upper")
    ) {
      return "Second Class (Upper Division)";
    }
    if (
      c.includes("lower") ||
      c.includes("second class (lower") ||
      c.includes("second class lower") ||
      c.includes("second division lower")
    ) {
      return "Second Class (Lower Division)";
    }
    if (c.includes("merit")) return "Merit";
    if (c.includes("pass")) return "Pass";
    return "";
  };

  // High-Performance Infinite Scroll State (100 initial records, lazy-loaded on scroll)
  const [visibleIngestCount, setVisibleIngestCount] = useState(100);
  const [visibleDispatcherCount, setVisibleDispatcherCount] = useState(100);
  const [visibleCount, setVisibleCount] = useState(100);
  const [visibleRegistryCount, setVisibleRegistryCount] = useState(100);
  const [visibleAuditLogsCount, setVisibleAuditLogsCount] = useState(50);

  // 1. COURSE MANAGER STATE (Moved up to prevent TDZ in statistics memo)
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [facultiesList, setFacultiesList] = useState<Faculty[]>([]);

  const FACULTIES =
    facultiesList.length > 0
      ? facultiesList.map((f) => f.name)
      : [
        "Faculty of Technology",
        "Faculty of Applied Sciences",
        "Faculty of Management Studies",
        "Faculty of Social Sciences & Humanities",
        "Faculty of Agriculture",
        "Faculty of Medicine and Allied Sciences",
      ];

  const DEGREE_DURATIONS = [
    "1 Year",
    "2 Years",
    "3 Years",
    "4 Years",
    "5 Years",
    "6 Years",
  ];

  // Student Registry States
  const [registryYear, setRegistryYear] = useState("");
  const [registryFaculty, setRegistryFaculty] = useState("");
  const [registryDegree, setRegistryDegree] = useState("");
  const [registrySession, setRegistrySession] = useState("");
  const [registryAttendance, setRegistryAttendance] = useState("");
  const [registrySearch, setRegistrySearch] = useState("");
  const [registryStudents, setRegistryStudents] = useState<StudentWithDegree[]>([]);
  const [registryClass, setRegistryClass] = useState("");
  const [emailsSentCount, setEmailsSentCount] = useState(0);

  // Cohort Statistics States
  const [statsYear, setStatsYear] = useState("");
  const [statsStudents, setStatsStudents] = useState<StudentWithDegree[]>([]);
  const [statsLoading, setStatsLoading] = useState(false);
  const [isAuditSpinning, setIsAuditSpinning] = useState(false);
  const [isStatsSpinning, setIsStatsSpinning] = useState(false);
  const [statsFacultyFilter, setStatsFacultyFilter] = useState("");
  const [statsDegreeFilter, setStatsDegreeFilter] = useState("");
  const [statsAttendanceFilter, setStatsAttendanceFilter] = useState("");
  const [statsClassFilter, setStatsClassFilter] = useState("");
  const [statsGenderFilter, setStatsGenderFilter] = useState("");
  const [statsDegreeSortOrder, setStatsDegreeSortOrder] = useState<"DEFAULT" | "FACULTY" | "DESC" | "ASC">("DEFAULT");

  // Academic Staff Cohort Statistics States
  const [statsSubTab, setStatsSubTab] = useState<"academic" | "staff">("academic");
  const [statsStaffList, setStatsStaffList] = useState<AcademicStaff[]>([]);
  const [statsStaffLoading, setStatsStaffLoading] = useState(false);
  const [statsStaffProcessionFilter, setStatsStaffProcessionFilter] = useState("");
  const [statsStaffSessionFilter, setStatsStaffSessionFilter] = useState("");
  const [sessionAllocations, setSessionAllocations] = useState<ConvocationSession[]>([]);

  const getGender = (student: any) => {
    const name = (student.name_with_initials || student.full_name || "").toLowerCase().trim();
    if (name.startsWith("mr ") || name.startsWith("mr.")) return "Male";
    if (name.startsWith("mrs ") || name.startsWith("mrs.") || name.startsWith("ms ") || name.startsWith("ms.")) return "Female";

    const nic = (student.nic_no || "").trim().replace(/[-\s]/g, "");
    if (nic.length === 10) {
      const dayVal = parseInt(nic.substring(2, 5), 10);
      if (!isNaN(dayVal)) {
        return dayVal > 500 ? "Female" : "Male";
      }
    } else if (nic.length === 12) {
      const dayVal = parseInt(nic.substring(4, 7), 10);
      if (!isNaN(dayVal)) {
        return dayVal > 500 ? "Female" : "Male";
      }
    }
    return "Unknown";
  };

  // Dynamically filter students for statistics calculation
  const filteredStats = React.useMemo(() => {
    let list = statsStudents;

    // Apply filters
    if (statsFacultyFilter) {
      list = list.filter((s) => s.faculty === statsFacultyFilter || s.degree_faculty === statsFacultyFilter);
    }
    if (statsDegreeFilter) {
      list = list.filter((s) => s.degree_id === statsDegreeFilter);
    }
    if (statsAttendanceFilter) {
      if (statsAttendanceFilter === "true" || statsAttendanceFilter === "attending") {
        list = list.filter((s) => String(s.attending_convocation) === "true" || s.attending_convocation === "attending");
      } else if (statsAttendanceFilter === "false" || statsAttendanceFilter === "in_absentia") {
        list = list.filter((s) => String(s.attending_convocation) === "false" || s.attending_convocation === "in_absentia");
      } else if (statsAttendanceFilter === "postponed") {
        list = list.filter((s) => s.attending_convocation === "postponed" || s.postponed_from_year !== null && s.postponed_from_year !== undefined);
      } else if (statsAttendanceFilter === "null") {
        list = list.filter((s) => (s.attending_convocation === null || s.attending_convocation === undefined) && !s.postponed_from_year);
      }
    }
    if (statsClassFilter) {
      list = list.filter((s) => {
        const cls = normalizeClassValue(s.class || s.degree_class);
        return cls === statsClassFilter;
      });
    }
    if (statsGenderFilter) {
      list = list.filter((s) => getGender(s) === statsGenderFilter);
    }

    // Now compute the summary metrics
    const totalCount = list.length;

    // Faculty count
    const facultyCounts: Record<string, { count: number; male: number; female: number; unknown: number }> = {};
    // Degree count
    const degreeCounts: Record<
      string,
      { id?: string; name: string; count: number; code: string; degree_no?: number | null; faculty?: string; male: number; female: number; unknown: number }
    > = {};

    // Pre-populate degreeCounts with all available degrees in the system (optionally filtered by faculty)
    const statsDegreesList = statsFacultyFilter
      ? degrees.filter((d) => d.faculty === statsFacultyFilter)
      : degrees;

    statsDegreesList.forEach((d) => {
      if (d.id) {
        degreeCounts[d.id] = {
          id: d.id,
          name: d.name_en || d.code || "Unknown Degree",
          count: 0,
          code: d.code || "",
          degree_no: d.degree_no !== undefined && d.degree_no !== null ? d.degree_no : null,
          faculty: d.faculty || "",
          male: 0,
          female: 0,
          unknown: 0,
        };
      }
    });
    // Class count
    const classCounts: Record<string, number> = {
      "First Class": 0,
      "Second Class (Upper Division)": 0,
      "Second Class (Lower Division)": 0,
      "Merit": 0,
      "Pass": 0,

    };
    // Gender count
    const genderCounts: Record<string, number> = {
      "Male": 0,
      "Female": 0,
      "Unknown": 0
    };
    // Attendance count
    const attendanceCounts: Record<string, number> = {
      "Attending": 0,
      "In Absentia": 0,
      "Postponed": 0,
      "No Response": 0
    };

    let totalGpa = 0;
    let gpaCount = 0;
    let maxGpa = 0;
    let minGpa = 4.0;

    const uniqueDegreesSet = new Set<string>();

    list.forEach((s) => {
      const g = getGender(s);

      // Faculty
      const fac = s.faculty || "Unknown Faculty";
      if (!facultyCounts[fac]) {
        facultyCounts[fac] = { count: 0, male: 0, female: 0, unknown: 0 };
      }
      facultyCounts[fac].count++;
      if (g === "Male") {
        facultyCounts[fac].male++;
      } else if (g === "Female") {
        facultyCounts[fac].female++;
      } else {
        facultyCounts[fac].unknown++;
      }

      // Degree
      const degKey = s.degree_id || s.degree_code || s.degree_name_en;
      if (degKey) {
        if (s.degree_id) uniqueDegreesSet.add(s.degree_id);
        const degName = s.degree_name_en || s.degree_code || "Unknown Degree";
        if (!degreeCounts[degKey]) {
          degreeCounts[degKey] = {
            id: s.degree_id || undefined,
            name: degName,
            count: 0,
            code: s.degree_code || "",
            degree_no: s.degree_number !== undefined && s.degree_number !== null ? s.degree_number : (s.degree_no !== undefined && s.degree_no !== null ? s.degree_no : null),
            faculty: s.faculty || s.degree_faculty || "",
            male: 0,
            female: 0,
            unknown: 0,
          };
        }
        degreeCounts[degKey].count++;
        if (g === "Male") {
          degreeCounts[degKey].male++;
        } else if (g === "Female") {
          degreeCounts[degKey].female++;
        } else {
          degreeCounts[degKey].unknown++;
        }
      }

      // Class
      const clsNormalized = normalizeClassValue(s.class || s.degree_class);
      if (clsNormalized) {
        classCounts[clsNormalized] = (classCounts[clsNormalized] || 0) + 1;
      } else {
        classCounts["General / No Class"] = (classCounts["General / No Class"] || 0) + 1;
      }

      // Gender
      genderCounts[g] = (genderCounts[g] || 0) + 1;

      // Attendance
      if (s.attending_convocation === "postponed" || s.postponed_from_year) {
        attendanceCounts["Postponed"]++;
      } else if (String(s.attending_convocation) === "true" || s.attending_convocation === "attending") {
        attendanceCounts["Attending"]++;
      } else if (String(s.attending_convocation) === "false" || s.attending_convocation === "in_absentia") {
        attendanceCounts["In Absentia"]++;
      } else {
        attendanceCounts["No Response"]++;
      }

      // GPA
      if (s.gpa !== undefined && s.gpa !== null && s.gpa !== "" && s.gpa !== "-") {
        const val = parseFloat(s.gpa);
        if (!isNaN(val)) {
          totalGpa += val;
          gpaCount++;
          if (val > maxGpa) maxGpa = val;
          if (val < minGpa) minGpa = val;
        }
      }
    });

    return {
      totalCount,
      uniqueDegreesCount: uniqueDegreesSet.size,
      offeringDegreesCount: Object.values(degreeCounts).filter((d) => d.count > 0).length,
      facultyCounts: Object.entries(facultyCounts).map(([name, data]) => ({
        name,
        count: data.count,
        male: data.male,
        female: data.female,
        unknown: data.unknown,
        pct: totalCount > 0 ? (data.count / totalCount) * 100 : 0
      })),
      degreeCounts: Object.values(degreeCounts).map((d) => ({
        ...d,
        pct: totalCount > 0 ? (d.count / totalCount) * 100 : 0
      })),
      classCounts: Object.entries(classCounts).map(([name, count]) => ({ name, count, pct: totalCount > 0 ? (count / totalCount) * 100 : 0 })),
      genderCounts: Object.entries(genderCounts).map(([name, count]) => ({ name, count, pct: totalCount > 0 ? (count / totalCount) * 100 : 0 })),
      attendanceCounts: Object.entries(attendanceCounts).map(([name, count]) => ({ name, count, pct: totalCount > 0 ? (count / totalCount) * 100 : 0 })),
      avgGpa: gpaCount > 0 ? (totalGpa / gpaCount).toFixed(2) : "-",
      maxGpa: gpaCount > 0 ? maxGpa.toFixed(2) : "-",
      minGpa: gpaCount > 0 ? minGpa.toFixed(2) : "-",
      gpaCount
    };
  }, [
    statsStudents,
    statsFacultyFilter,
    statsDegreeFilter,
    statsAttendanceFilter,
    statsClassFilter,
    statsGenderFilter,
    degrees
  ]);

  const sortedDegreeCounts = React.useMemo(() => {
    const getFacultyIndex = (facultyName?: string) => {
      if (!facultyName) return 999;
      const idx = FACULTIES.findIndex((f: string) => f.toLowerCase() === facultyName.toLowerCase());
      return idx !== -1 ? idx : 998;
    };

    const getDegNo = (item: any) => (item.degree_no !== null && item.degree_no !== undefined ? item.degree_no : 9999);

    return [...filteredStats.degreeCounts].sort((a: any, b: any) => {
      if (statsDegreeSortOrder === "DESC") {
        if (b.count !== a.count) return b.count - a.count;
        const facDiff = getFacultyIndex(a.faculty) - getFacultyIndex(b.faculty);
        if (facDiff !== 0) return facDiff;
        return getDegNo(a) - getDegNo(b);
      }

      if (statsDegreeSortOrder === "ASC") {
        if (a.count !== b.count) return a.count - b.count;
        const facDiff = getFacultyIndex(a.faculty) - getFacultyIndex(b.faculty);
        if (facDiff !== 0) return facDiff;
        return getDegNo(a) - getDegNo(b);
      }

      if (statsDegreeSortOrder === "FACULTY") {
        const facDiff = getFacultyIndex(a.faculty) - getFacultyIndex(b.faculty);
        if (facDiff !== 0) return facDiff;
        return getDegNo(a) - getDegNo(b);
      }

      // DEFAULT order:
      // When no students are present, display in faculty order + degree_no order.
      // When students are present, display in descending student count order.
      if (filteredStats.totalCount === 0) {
        const facDiff = getFacultyIndex(a.faculty) - getFacultyIndex(b.faculty);
        if (facDiff !== 0) return facDiff;
        return getDegNo(a) - getDegNo(b);
      } else {
        if (b.count !== a.count) return b.count - a.count;
        const facDiff = getFacultyIndex(a.faculty) - getFacultyIndex(b.faculty);
        if (facDiff !== 0) return facDiff;
        return getDegNo(a) - getDegNo(b);
      }
    });
  }, [filteredStats.degreeCounts, filteredStats.totalCount, statsDegreeSortOrder, FACULTIES]);

  const getStaffProcessionLabel = (key?: string | null) => {
    if (!key) return "Academic Staff Procession";
    const PROC_MAP: Record<string, string> = {
      chancellor: "Chancellor's Procession",
      senate: "Senate Procession",
      academic_staff: "Academic Staff Procession",
      executive_members: "Executive Members Procession",
      academic_support_staff: "Academic Support Staff Procession",
      other_staff: "Other Staff Procession",
    };
    return PROC_MAP[key] || key;
  };

  const availableStaffSessions = React.useMemo(() => {
    const set = new Set<number>();
    (sessionAllocations || []).forEach((group: any) => {
      (group.sessions || []).forEach((s: any) => {
        if (s.session_number) set.add(Number(s.session_number));
      });
    });
    (statsStaffList || []).forEach((s: any) => {
      if (s.session_number) set.add(Number(s.session_number));
      if (Array.isArray(s.preferred_sessions)) {
        s.preferred_sessions.forEach((p: any) => set.add(Number(p)));
      }
    });
    const list = Array.from(set).sort((a, b) => a - b);
    return list.length > 0 ? list : [1, 2, 3, 4];
  }, [sessionAllocations, statsStaffList]);

  const filteredStaffStats = React.useMemo(() => {
    let availableList = statsStaffList;

    if (statsFacultyFilter) {
      availableList = availableList.filter((s) => s.faculty === statsFacultyFilter);
    }

    if (statsStaffProcessionFilter) {
      availableList = availableList.filter((s) => {
        const pLabel = getStaffProcessionLabel(s.procession);
        return s.procession === statsStaffProcessionFilter || pLabel === statsStaffProcessionFilter;
      });
    }

    const totalCount = availableList.length;
    let attendingCount = 0;
    let notAttendingCount = 0;
    let noResponseCount = 0;

    const STANDARD_PROC_KEYS = [
      { key: "chancellor", label: "Chancellor's Procession" },
      { key: "senate", label: "Senate Procession" },
      { key: "academic_staff", label: "Academic Staff Procession" },
      { key: "executive_members", label: "Executive Members Procession" },
      { key: "academic_support_staff", label: "Academic Support Staff Procession" },
      { key: "other_staff", label: "Other Staff Procession" },
    ];

    const procMap: Record<string, { key: string; label: string; total: number; attending: number; notAttending: number; noResponse: number }> = {};

    STANDARD_PROC_KEYS.forEach((p) => {
      procMap[p.label] = { key: p.key, label: p.label, total: 0, attending: 0, notAttending: 0, noResponse: 0 };
    });

    statsStaffList.forEach((s) => {
      const label = getStaffProcessionLabel(s.procession);
      if (!procMap[label]) {
        procMap[label] = { key: s.procession || label, label, total: 0, attending: 0, notAttending: 0, noResponse: 0 };
      }
    });

    availableList.forEach((s) => {
      const label = getStaffProcessionLabel(s.procession);
      if (!procMap[label]) {
        procMap[label] = { key: s.procession || label, label, total: 0, attending: 0, notAttending: 0, noResponse: 0 };
      }
      procMap[label].total++;
    });

    const targetSession = statsStaffSessionFilter ? Number(statsStaffSessionFilter) : null;

    availableList.forEach((s) => {
      const isAttendingOverall = String(s.attending_convocation) === "true" || s.attending_convocation === "attending";
      const isNotAttendingOverall = String(s.attending_convocation) === "false" || s.attending_convocation === "not_attending" || s.attending_convocation === "in_absentia";

      let isAttendingThisSession = isAttendingOverall;
      if (targetSession !== null && isAttendingOverall) {
        const excluded = (s.excluded_sessions || []).map((x: any) => Number(x));
        if (excluded.includes(targetSession)) {
          isAttendingThisSession = false;
        } else if (s.procession === 'chancellor') {
          isAttendingThisSession = true;
        } else {
          const isAssigned = Number(s.session_number) === targetSession;
          const isPreferred = Array.isArray(s.preferred_sessions) && s.preferred_sessions.map((x: any) => Number(x)).includes(targetSession);
          isAttendingThisSession = isAssigned || isPreferred;
        }
      }

      const label = getStaffProcessionLabel(s.procession);

      if (isAttendingThisSession) {
        attendingCount++;
        if (procMap[label]) procMap[label].attending++;
      } else if (isNotAttendingOverall) {
        notAttendingCount++;
        if (procMap[label]) procMap[label].notAttending++;
      } else {
        noResponseCount++;
        if (procMap[label]) procMap[label].noResponse++;
      }
    });

    // Cloak Types requested by Faculty (Omitting Ceremonial Cloak)
    const facultyCloakMap: Record<string, Record<string, number>> = {};
    const cloakTypesSet = new Set<string>();

    const cloakList = statsFacultyFilter ? statsStaffList.filter(s => s.faculty === statsFacultyFilter) : statsStaffList;

    cloakList.forEach((s) => {
      const fac = s.faculty || "Unassigned / Other";
      const rawCloak = (s.eligible_cloak || "").trim();

      // Omit Ceremonial cloaks per user requirement
      if (!rawCloak || rawCloak.toLowerCase() === 'none' || rawCloak.toLowerCase().includes('ceremonial')) {
        return;
      }

      cloakTypesSet.add(rawCloak);
      if (!facultyCloakMap[fac]) {
        facultyCloakMap[fac] = {};
      }
      facultyCloakMap[fac][rawCloak] = (facultyCloakMap[fac][rawCloak] || 0) + 1;
    });

    const allCloakTypes = Array.from(cloakTypesSet).sort();

    const facultyCloaksList = Object.entries(facultyCloakMap).map(([faculty, cloaks]) => {
      const totalFacCloaks = Object.values(cloaks).reduce((a, b) => a + b, 0);
      return {
        faculty,
        cloaks,
        totalFacCloaks,
      };
    }).sort((a, b) => b.totalFacCloaks - a.totalFacCloaks);

    const cloakTypeTotals: Record<string, number> = {};
    let grandTotalCloaks = 0;
    allCloakTypes.forEach((cType) => {
      cloakTypeTotals[cType] = 0;
    });

    facultyCloaksList.forEach((item) => {
      grandTotalCloaks += item.totalFacCloaks;
      allCloakTypes.forEach((cType) => {
        cloakTypeTotals[cType] += (item.cloaks[cType] || 0);
      });
    });

    const processionCounts = Object.values(procMap).filter((p) => p.total > 0 || !statsStaffProcessionFilter);

    return {
      totalCount,
      attendingCount,
      notAttendingCount,
      noResponseCount,
      processionCounts,
      allCloakTypes,
      facultyCloaksList,
      cloakTypeTotals,
      grandTotalCloaks,
    };
  }, [statsStaffList, statsFacultyFilter, statsStaffProcessionFilter, statsStaffSessionFilter]);

  // Verification Letter Modal States
  const [verLetterStudent, setVerLetterStudent] = useState<any | null>(null);
  const [verLetterGenerating, setVerLetterGenerating] = useState(false);
  const [verLetterInputs, setVerLetterInputs] = useState({
    yourNumber: "",
    myNumber: "",
    refLetterDate: "",
    addressee: "",
    staffName: "",
    staffDesignation: "",
    medium: "",
  });

  const [certGeneratingId, setCertGeneratingId] = useState<string | null>(null);
  const [passGeneratingId, setPassGeneratingId] = useState<string | null>(null);
  const certAbortControllerRef = useRef<AbortController | null>(null);
  const passAbortControllerRef = useRef<AbortController | null>(null);

  const handleGenerateIndividualCertificate = async (student: any) => {
    const controller = new AbortController();
    certAbortControllerRef.current = controller;
    setCertGeneratingId(student.id);
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ studentId: student.id }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to generate certificate");
      }

      const blob = await response.blob();
      await downloadBlobAsDataUrl(
        blob,
        `Certificate_${student.registration_no || student.index_no}.pdf`,
      );
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Certificate generation cancelled by user.");
        return;
      }
      console.error("Individual certificate generation failed:", err);
      alert(err.message || "Failed to generate certificate");
    } finally {
      setCertGeneratingId(null);
      certAbortControllerRef.current = null;
    }
  };

  const handleCancelIndividualCertificate = async (student?: any) => {
    if (certAbortControllerRef.current) {
      certAbortControllerRef.current.abort();
      certAbortControllerRef.current = null;
    }
    setCertGeneratingId(null);
    if (student?.id) {
      try {
        await fetch("/api/admin/certificates", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ revertStudentId: student.id }),
        });
      } catch (err) {
        console.error("Failed to revert individual certificate number:", err);
      }
    }
    if (typeof loadStudents === "function") {
      loadStudents(true);
    }
  };

  const handleGenerateIndividualPass = async (student: any) => {
    const controller = new AbortController();
    passAbortControllerRef.current = controller;
    setPassGeneratingId(student.id);
    try {
      const response = await fetch("/api/admin/student-passes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ studentId: student.id }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to generate student pass");
      }

      const blob = await response.blob();
      await downloadBlobAsDataUrl(
        blob,
        `Student_Pass_${student.registration_no || student.index_no}.pdf`,
      );
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Student pass generation cancelled by user.");
        return;
      }
      console.error("Individual student pass generation failed:", err);
      alert(err.message || "Failed to generate student pass");
    } finally {
      setPassGeneratingId(null);
      passAbortControllerRef.current = null;
    }
  };

  const handleCancelIndividualPass = () => {
    if (passAbortControllerRef.current) {
      passAbortControllerRef.current.abort();
      passAbortControllerRef.current = null;
    }
    setPassGeneratingId(null);
  };

  const handleDownloadVerificationLetter = async () => {
    if (!verLetterStudent) return;
    setVerLetterGenerating(true);
    try {
      const blob = await generateVerificationLetterPDF(
        verLetterStudent,
        verLetterInputs,
      );
      await downloadBlobAsDataUrl(
        blob,
        `Verification_Letter_${verLetterStudent.registration_no || verLetterStudent.index_no}.pdf`,
      );
    } catch (err) {
      console.error("Verification letter download failed:", err);
    } finally {
      setVerLetterGenerating(false);
    }
  };

  // Staff Authentication States
  const [staffUser, setStaffUser] = useState<Pick<Staff, "name" | "role" | "username"> | null>(role === "Staff" ? demoStaff : demoAdmin);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Staff Account Registry States
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [newStaffUsername, setNewStaffUsername] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [newStaffConfirmPassword, setNewStaffConfirmPassword] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<"Staff" | "Administrator">(
    "Staff",
  );

  // Toggle Password View & Reset Modal States
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [resetUsername, setResetUsername] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  // Global loading / error
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Database backup and restoration states
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreLoading, setRestoreLoading] = useState<boolean>(false);
  const [restoreProgressStep, setRestoreProgressStep] = useState<number>(0);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [confirmText, setConfirmText] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // 1. COURSE MANAGER STATE
  const [degCode, setDegCode] = useState("");
  const [degFaculty, setDegFaculty] = useState("Faculty of Technology");
  const [degNo, setDegNo] = useState("");
  const [degEn, setDegEn] = useState("");
  const [degSi, setDegSi] = useState("");
  const [degTa, setDegTa] = useState("");
  const [degType, setDegType] = useState<"Internal" | "External">("Internal");
  const [degStartDate, setDegStartDate] = useState("");
  const [degDuration, setDegDuration] = useState("");

  // Edit degree states
  const [editingDegree, setEditingDegree] = useState<any | null>(null);
  const [editEn, setEditEn] = useState("");
  const [editSi, setEditSi] = useState("");
  const [editTa, setEditTa] = useState("");
  const [editType, setEditType] = useState<"Internal" | "External">("Internal");
  const [editStartDate, setEditStartDate] = useState("");
  const [editDuration, setEditDuration] = useState("");

  const [filterRegFaculty, setFilterRegFaculty] = useState("");
  const [filterRegType, setFilterRegType] = useState("");
  const [searchDegreeQuery, setSearchDegreeQuery] = useState("");

  const filteredDegrees = React.useMemo(() => {
    return degrees.filter((d) => {
      if (filterRegFaculty && d.faculty !== filterRegFaculty) return false;
      if (filterRegType && d.type !== filterRegType) return false;
      if (searchDegreeQuery) {
        const query = searchDegreeQuery.toLowerCase().trim();
        const codeMatch = (d.code || "").toLowerCase().includes(query);
        const nameEnMatch = (d.name_en || "").toLowerCase().includes(query);
        const nameSiMatch = (d.name_si || "").toLowerCase().includes(query);
        const nameTaMatch = (d.name_ta || "").toLowerCase().includes(query);
        if (!codeMatch && !nameEnMatch && !nameSiMatch && !nameTaMatch)
          return false;
      }
      return true;
    });
  }, [degrees, filterRegFaculty, filterRegType, searchDegreeQuery]);


  // 2. INGESTION STATE
  const [ingestFile, setIngestFile] = useState<File | null>(null);
  const [ingestFaculty, setIngestFaculty] = useState("");
  const [ingestDegreeId, setIngestDegreeId] = useState("");
  const [stagingResults, setStagingResults] = useState<any[]>([]);
  const [isValidBatch, setIsValidBatch] = useState(false);
  const [showStagingModal, setShowStagingModal] = useState(false);
  const [degreeStagingResults, setDegreeStagingResults] = useState<any[]>([]);
  const [isDegreeBatchValid, setIsDegreeBatchValid] = useState(false);
  const [showDegreeStagingModal, setShowDegreeStagingModal] = useState(false);
  const [isDraggingStudentFile, setIsDraggingStudentFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 3. TIMELINE STATE
  const [openDate, setOpenDate] = useState("");
  const [closeDate, setCloseDate] = useState("");
  const [isManuallyClosed, setIsManuallyClosed] = useState(false);
  const [timelineConfig, setTimelineConfig] = useState<RegistrationWindow | null>(null);

  // 3.1. STAFF TIMELINE STATE
  const [staffOpenDate, setStaffOpenDate] = useState("");
  const [staffCloseDate, setStaffCloseDate] = useState("");
  const [isStaffManuallyClosed, setIsStaffManuallyClosed] = useState(false);
  const [staffTimelineConfig, setStaffTimelineConfig] = useState<StaffRegistrationWindow | null>(null);

  // 3.1. CERTIFICATE LAYOUT MANAGER STATE
  const [layoutConfig, setLayoutConfig] = useState<CertificateLayout | null>(null);
  const [layoutLoading, setLayoutLoading] = useState(false);
  const [layoutSide, setLayoutSide] = useState<"front" | "back">("front");
  const [certConfigTab, setCertConfigTab] = useState<
    "front" | "back_si" | "back_ta"
  >("front");
  const [mockStudentName, setMockStudentName] = useState("KUMARA A.B.C.D.E.F.");
  const [selectedMockDegreeCode, setSelectedMockDegreeCode] = useState("");
  const [mockPreviewDownloading, setMockPreviewDownloading] = useState(false);
  const [mockGraduationDate, setMockGraduationDate] = useState("2023-07-27");
  const [showCertLayoutEditor, setShowCertLayoutEditor] = useState(true);

  // States for approved students lookup inside mock generator
  const [approvedStudents, setApprovedStudents] = useState<any[]>([]);
  const [approvedStudentsLoading, setApprovedStudentsLoading] = useState(false);
  const [mockSearchQuery, setMockSearchQuery] = useState("");
  const [mockFacultyFilter, setMockFacultyFilter] = useState("all");
  const [mockDegreeFilter, setMockDegreeFilter] = useState("all");

  // 4. AUDIT STATE
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isEditingSpelling, setIsEditingSpelling] = useState(false);
  const [spellingInputValue, setSpellingInputValue] = useState("");

  useEffect(() => {
    setIsEditingSpelling(false);
    setSpellingInputValue("");
  }, [selectedStudent?.id]);

  const [filterFaculty, setFilterFaculty] = useState("");
  const [filterDegreeId, setFilterDegreeId] = useState("");
  const [auditSearch, setAuditSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterAttending, setFilterAttending] = useState("");
  const [filterResponseStatus, setFilterResponseStatus] =
    useState<string>("all");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    confirmVariant?: "danger" | "primary";
    onConfirm: () => void;
  } | null>(null);

  const showConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel = "Confirm",
    confirmVariant: "danger" | "primary" = "danger"
  ) => {
    setConfirmDialog({
      isOpen: true,
      title,
      message,
      confirmLabel,
      confirmVariant,
      onConfirm: () => {
        setConfirmDialog(null);
        onConfirm();
      },
    });
  };
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLogsSpinning, setIsLogsSpinning] = useState(false);

  // Admin logs filter states
  const [logSearchActor, setLogSearchActor] = useState("");
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [logSearchAction, setLogSearchAction] = useState("");
  const [logDateFrom, setLogDateFrom] = useState("");
  const [logDateTo, setLogDateTo] = useState("");
  const [logSearchSeverity, setLogSearchSeverity] = useState("");
  const [logSearchEventType, setLogSearchEventType] = useState("");

  const filteredAuditLogs = React.useMemo(() => {
    return auditLogs.filter((log) => {
      if (
        logSearchActor &&
        !log.admin_id.toLowerCase().includes(logSearchActor.toLowerCase())
      ) {
        return false;
      }
      if (logSearchQuery) {
        const query = logSearchQuery.toLowerCase();
        const matchesStudent =
          (log.name_with_initials || "").toLowerCase().includes(query) ||
          (log.index_no || "").toLowerCase().includes(query) ||
          (log.email || "").toLowerCase().includes(query);
        if (!matchesStudent) return false;
      }
      if (
        logSearchAction &&
        !log.action_taken.toLowerCase().includes(logSearchAction.toLowerCase())
      ) {
        return false;
      }
      if (
        logSearchSeverity &&
        (log.severity || "INFO").toLowerCase() !== logSearchSeverity.toLowerCase()
      ) {
        return false;
      }
      if (
        logSearchEventType &&
        !(log.event_type || "GENERAL").toLowerCase().includes(logSearchEventType.toLowerCase())
      ) {
        return false;
      }
      if (logDateFrom && new Date(log.timestamp) < new Date(logDateFrom)) {
        return false;
      }
      if (logDateTo) {
        const toDate = new Date(logDateTo);
        toDate.setHours(23, 59, 59, 999);
        if (new Date(log.timestamp) > toDate) {
          return false;
        }
      }
      return true;
    });
  }, [
    auditLogs,
    logSearchActor,
    logSearchQuery,
    logSearchAction,
    logSearchSeverity,
    logSearchEventType,
    logDateFrom,
    logDateTo,
  ]);

  const deferredAuditSearch = React.useDeferredValue(auditSearch);
  const filteredAuditStudents = React.useMemo(() => {
    if (!deferredAuditSearch.trim()) return students;
    const q = deferredAuditSearch.toLowerCase().trim();
    return students.filter(
      (s) =>
        (s.full_name || "").toLowerCase().includes(q) ||
        (s.name_with_initials || "").toLowerCase().includes(q) ||
        (s.registration_no || "").toLowerCase().includes(q)
    );
  }, [students, deferredAuditSearch]);

  const auditSubmittedCount = React.useMemo(() => {
    return filteredAuditStudents.filter((s: any) => s.attendance_confirmed).length;
  }, [filteredAuditStudents]);

  const auditApprovedCount = React.useMemo(() => {
    return filteredAuditStudents.filter((s: any) => s.verification_status === "Approved").length;
  }, [filteredAuditStudents]);

  // Keyboard navigation for Candidate Registry in Split Audit Center
  useEffect(() => {
    if (activeTab !== "audit" || filteredAuditStudents.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;

      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.getAttribute("contenteditable") === "true")
      ) {
        return;
      }

      e.preventDefault();

      const currentIndex = filteredAuditStudents.findIndex(
        (st) => st.id === selectedStudent?.id
      );

      let nextIndex = currentIndex;
      if (e.key === "ArrowUp") {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : filteredAuditStudents.length - 1;
      } else if (e.key === "ArrowDown") {
        nextIndex = currentIndex < filteredAuditStudents.length - 1 ? currentIndex + 1 : 0;
      }

      if (nextIndex !== -1) {
        if (nextIndex >= visibleCount) {
          setVisibleCount(nextIndex + 25);
        }
        setSelectedStudent(filteredAuditStudents[nextIndex]);
        setTimeout(() => {
          const element = document.getElementById(`student-item-${filteredAuditStudents[nextIndex].id}`);
          if (element) {
            element.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
        }, 50);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, filteredAuditStudents, selectedStudent, visibleCount]);

  // 5. SEATING STATE
  const [allocateFaculty, setAllocateFaculty] = useState(
    "Faculty of Technology (Internal)",
  );
  const [allocateSession, setAllocateSession] = useState("1");

  // 6. CERTIFICATE PRINT STATE
  const [printStatus, setPrintStatus] = useState<any>({
    status: "idle",
    current: 0,
    total: 0,
    error: null,
    outputPath: null,
  });
  const [printFaculty, setPrintFaculty] = useState("");

  // 6.2. STUDENT PASSES STATE
  const [passStatus, setPassStatus] = useState<any>({
    status: "idle",
    current: 0,
    total: 0,
    error: null,
    outputPath: null,
  });
  const [passFaculty, setPassFaculty] = useState("");
  const [passDegreeId, setPassDegreeId] = useState("");
  const [showPassLayoutEditor, setShowPassLayoutEditor] = useState(true);
  const [selectedPassTemplateKey, setSelectedPassTemplateKey] = useState<
    "pass_page_1" | "pass_page_2" | "pass_page_3" | "pass_page_4"
  >("pass_page_1");
  const [passTemplateSubject, setPassTemplateSubject] = useState("");
  const [passTemplateBody, setPassTemplateBody] = useState("");
  const [initialPassTemplateBody, setInitialPassTemplateBody] = useState("");
  const passIframeRef = useRef<HTMLIFrameElement>(null);
  const [printDegreeId, setPrintDegreeId] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [errorMsg]);

  useEffect(() => {
    if (loginError) {
      const timer = setTimeout(() => setLoginError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [loginError]);

  useEffect(() => {
    setPrintDegreeId("");
  }, [printFaculty]);

  // 7. MULTI-YEAR, DISPATCH, PARAMS & TEMPLATES STATES
  const [newFacultyName, setNewFacultyName] = useState("");

  const [convocationSessions, setConvocationSessions] = useState<any[]>([]);
  const [newSessionNumber, setNewSessionNumber] = useState("");
  const [newSessionName, setNewSessionName] = useState("");

  const [activeConvocationYear, setActiveConvocationYear] = useState("2026");
  const [convocationYears, setConvocationYears] = useState<any[]>([]);
  const [filterConvocationYear, setFilterConvocationYear] = useState("");
  const [transitionYear, setTransitionYear] = useState("");

  const yearOptions = React.useMemo(() => {
    const dbYears = convocationYears.map((y: any) => y.convocation_year);
    const currentYear = new Date().getFullYear();
    const futureYears = Array.from({ length: 6 }, (_, i) =>
      String(currentYear + i),
    );
    const merged = Array.from(new Set([...dbYears, ...futureYears]));
    return merged.sort((a, b) => b.localeCompare(a));
  }, [convocationYears]);

  const SESSIONS = React.useMemo(() => {
    if (convocationSessions.length > 0) {
      const nums = convocationSessions.map((s: any) =>
        Number(s.session_number),
      );
      return Array.from(new Set(nums)).sort((a, b) => a - b);
    }
    return [1, 2, 3, 4];
  }, [convocationSessions]);

  const [emailTemplates, setEmailTemplates] = useState<any[]>([]);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<
    | "magic_link"
    | "rejection"
    | "confirmation"
    | "in_absentia"
    | "pass_page_1"
    | "pass_page_2"
    | "pass_page_3"
    | "pass_page_4"
  >("magic_link");
  const [templateSubject, setTemplateSubject] = useState("");
  const [templateBody, setTemplateBody] = useState("");
  const [initialTemplateBody, setInitialTemplateBody] = useState("");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [dispatcherStudents, setDispatcherStudents] = useState<Student[]>([]);
  const [selectedDispatcherStudents, setSelectedDispatcherStudents] = useState<
    any[]
  >([]);
  const [dispatchType, setDispatchType] = useState<
    "onboarding" | "confirmation" | "in_absentia" | "emergency"
  >("onboarding");
  const [emergencySubject, setEmergencySubject] = useState("");
  const [emergencyBody, setEmergencyBody] = useState("");
  const [dispatchFacultyFilter, setDispatchFacultyFilter] = useState("");
  const [dispatchDegreeFilter, setDispatchDegreeFilter] = useState("");
  const [dispatchSearchRegNo, setDispatchSearchRegNo] = useState("");
  const [dispatchStatusFilter, setDispatchStatusFilter] = useState<
    "" | "Sent" | "Pending"
  >("");
  const [dispatchResponseFilter, setDispatchResponseFilter] = useState<
    "" | "submitted" | "pending"
  >("");

  // Session Allocation workspace states
  const [sessAllocGroup, setSessAllocGroup] = useState("");
  const [sessAllocDegreeId, setSessAllocDegreeId] = useState("");
  const [sessAllocSession, setSessAllocSession] = useState("");
  const [draggedItem, setDraggedItem] = useState<{ sessionNumber: number; index: number } | null>(null);
  // ISO date string (YYYY-MM-DD) stored internally, displayed as "25th May 2026"
  const [sessAllocDate, setSessAllocDate] = useState("");
  // 24h time string (HH:MM) stored internally, displayed as "09.00 a.m."
  const [sessAllocTime, setSessAllocTime] = useState("");
  const [passSessionOverrides, setPassSessionOverrides] = useState<Record<string, { passDate: string; passTime: string }>>({});

  const handleSelectSession = (sessNumStr: string) => {
    setSessAllocSession(sessNumStr);
    if (sessNumStr && convocationSessions.length > 0) {
      const found = convocationSessions.find(
        (s: any) => String(s.session_number) === String(sessNumStr)
      );
      if (found) {
        if (found.session_date) {
          const dateVal = found.session_date.includes("T")
            ? found.session_date.split("T")[0]
            : found.session_date;
          setSessAllocDate(dateVal);
        } else {
          setSessAllocDate("");
        }
        if (found.session_time) {
          setSessAllocTime(found.session_time);
        } else {
          setSessAllocTime("");
        }
      } else {
        setSessAllocDate("");
        setSessAllocTime("");
      }
    } else if (!sessNumStr) {
      setSessAllocDate("");
      setSessAllocTime("");
    }
  };

  useEffect(() => {
    if (sessAllocSession && convocationSessions.length > 0) {
      const found = convocationSessions.find(
        (s: any) => String(s.session_number) === String(sessAllocSession)
      );
      if (found) {
        if (found.session_date) {
          const dateVal = found.session_date.includes("T")
            ? found.session_date.split("T")[0]
            : found.session_date;
          setSessAllocDate(dateVal);
        }
        if (found.session_time) {
          setSessAllocTime(found.session_time);
        }
      }
    }
  }, [convocationSessions, sessAllocSession]);

  /** Format ISO date string to "dd/mm/yyyy" */
  const formatSessionDate = (isoDate: string): string => {
    if (!isoDate) return "";
    const parts = isoDate.split("T")[0].split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day}/${month}/${year}`;
    }
    return isoDate;
  };

  /** Format database date to "dd/mm/yyyy" safely */
  const formatSlashDateStr = (dateStr: string | null | undefined): string => {
    if (!dateStr) return "-";
    const parts = dateStr.split("T")[0].split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day}/${month}/${year}`;
    }
    return dateStr;
  };

  /** Format 24h time string "HH:MM" to "09.00 a.m." */
  const formatSessionTime = (time24: string): string => {
    if (!time24) return "";
    const parts = time24.split(":");
    if (parts.length >= 2 && !isNaN(parseInt(parts[0], 10))) {
      let h = parseInt(parts[0], 10);
      const m = parts[1] ? parts[1].substring(0, 2) : "00";
      const period = h >= 12 ? "p.m." : "a.m.";
      h = h % 12 || 12;
      return `${String(h).padStart(2, "0")}.${m} ${period}`;
    }
    return time24;
  };

  const [showAddDegreeModal, setShowAddDegreeModal] = useState(false);

  // 8. BULK DATA INGESTION DELETION STATES
  const [ingestStudents, setIngestStudents] = useState<any[]>([]);
  const [ingestSearchIndex, setIngestSearchIndex] = useState("");
  const [ingestFacultyFilter, setIngestFacultyFilter] = useState("");
  const [ingestDegreeFilter, setIngestDegreeFilter] = useState("");
  const [selectedIngestStudents, setSelectedIngestStudents] = useState<
    string[]
  >([]);

  const statsDegreeStudentStats = React.useMemo(() => {
    return [];
  }, []);

  // --- Custom State Variables for Advanced Refinements ---
  const [hasStudents, setHasStudents] = useState(false);
  const [showEditGroupsModal, setShowEditGroupsModal] = useState(false);
  const [showEditSessionsModal, setShowEditSessionsModal] = useState(false);
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(
    null,
  );
  const [renamingSessionNumber, setRenamingSessionNumber] = useState("");
  const [renamingSessionName, setRenamingSessionName] = useState("");
  const [renamingSessionDate, setRenamingSessionDate] = useState("");
  const [renamingSessionTime, setRenamingSessionTime] = useState("");
  const [renamingFacultyId, setRenamingFacultyId] = useState<string | null>(
    null,
  );
  const [renamingFacultyName, setRenamingFacultyName] = useState("");
  const [showManualAddModal, setShowManualAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [manualStudent, setManualStudent] = useState({
    registration_no: "",
    index_no: "",
    nic_no: "",
    full_name: "",
    name_with_initials: "",
    email: "",
    contact_no: "",
    address: "",
    gpa: "",
    class: "",
    faculty: "",
    degree_id: "",
    effective_date: "",
  });
  const [bulkSlipScope, setBulkSlipScope] = useState("system");
  const [bulkSlipFaculty, setBulkSlipFaculty] = useState("");
  const [bulkSlipDegreeId, setBulkSlipDegreeId] = useState("");



  // ----------------------------------------------------
  // DATA FETCHING HOOKS
  // ----------------------------------------------------
  const loadDispatcherStudents = async (force = false) => {
    const currentKey = activeConvocationYear;
    if (!force && lastLoadedDispatcherKey.current === currentKey && dispatcherStudents.length > 0) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/review?convocationYear=${activeConvocationYear}`,
        force ? { headers: { 'x-force-refetch': 'true' } } : undefined
      );
      const json = await res.json();
      if (res.ok && json.success) {
        lastLoadedDispatcherKey.current = currentKey;
        setDispatcherStudents((prev: any[]) => {
          if (JSON.stringify(prev) === JSON.stringify(json.data)) return prev;
          return json.data;
        });
      }
    } catch (err) {
      console.error("Failed to load dispatcher students:", err);
    }
  };

  const [dashboardStudentsCount, setDashboardStudentsCount] = useState<number | null>(null);
  const [dashboardStaffCount, setDashboardStaffCount] = useState<number | null>(null);

  const loadDashboardCounts = async (year?: string) => {
    const targetYear = year || activeConvocationYear;
    if (!targetYear) return;
    try {
      const [studRes, staffRes] = await Promise.all([
        fetch(`/api/admin/review?convocationYear=${targetYear}`),
        fetch(`/api/admin/academic-staff/list?convocation_year=${targetYear}`),
      ]);
      const studJson = await studRes.json();
      const staffJson = await staffRes.json();
      if (studRes.ok && studJson.success && Array.isArray(studJson.data)) {
        setDashboardStudentsCount(studJson.data.length);
      }
      if (staffRes.ok && staffJson.success && Array.isArray(staffJson.data)) {
        setDashboardStaffCount(staffJson.data.length);
      }
    } catch (err) {
      console.error("Failed to load dashboard counts:", err);
    }
  };

  const loadDegrees = async (year?: string) => {
    const targetYear = year || activeConvocationYear;
    const url = targetYear ? `/api/degrees?convocationYear=${targetYear}` : "/api/degrees";
    const res = await fetch(url);
    const json = await res.json();
    if (res.ok) {
      setDegrees(json.data);
      if (json.data && json.data.length > 0) {
        setSelectedMockDegreeCode((prev) => prev || json.data[0].code);
      }
    }
  };

  // ─── FRONTEND COMPONENT ───
  const handleDownloadMockCertificate = async () => {
    if (!layoutConfig) return;
    setMockPreviewDownloading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/certificate-layout/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          layoutConfig,
          studentName: mockStudentName,
          degreeCode: selectedMockDegreeCode,
          graduationDate: mockGraduationDate,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to generate PDF.");
      }

      // 1. Read the network stream as an arrayBuffer first
      const buffer = await res.arrayBuffer();

      // 2. Validate that the browser actually received data bytes
      if (buffer.byteLength === 0) {
        throw new Error(
          "Received an empty file from the server. Check your backend output.",
        );
      }

      // 3. Reconstruct the blob inside the browser context and download as data URL to prevent Chrome/IDM interceptions
      const blob = new Blob([buffer], { type: "application/pdf" });
      await downloadBlobAsDataUrl(
        blob,
        `Mock_Certificate_${mockStudentName.replace(/\s+/g, "_")}.pdf`,
      );
    } catch (err: any) {
      console.error("Download fail:", err);
      setErrorMsg(err.message || "Network error downloading certificate.");
    } finally {
      setMockPreviewDownloading(false);
    }
  };

  const loadTimeline = async () => {
    const res = await fetch("/api/timeline");
    const json = await res.json();
    if (res.ok && json.data) {
      setTimelineConfig(json.data);
      setIsManuallyClosed(json.data.is_manually_closed || false);
      if (json.data.convocation_year) {
        setActiveConvocationYear(json.data.convocation_year);
      }

      const formatLocal = (d: Date) => {
        const offset = d.getTimezoneOffset();
        const local = new Date(d.getTime() - offset * 60 * 1000);
        return local.toISOString().slice(0, 16);
      };

      const now = new Date();
      const openTime = new Date(json.data.open_date);
      const closeTime = new Date(json.data.close_date);

      const isEpoch = openTime.getFullYear() <= 1970;
      const isCurrentlyClosed =
        now < openTime || now > closeTime || json.data.is_manually_closed;

      if (isEpoch || isCurrentlyClosed) {
        setOpenDate(formatLocal(now));
      } else {
        setOpenDate(formatLocal(openTime));
      }

      if (closeTime.getFullYear() <= 1970) {
        const defaultClose = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        setCloseDate(formatLocal(defaultClose));
      } else {
        setCloseDate(formatLocal(closeTime));
      }
    }
  };

  const loadStaffTimeline = async () => {
    try {
      const res = await fetch("/api/timeline/staff");
      const json = await res.json();
      
      const formatLocal = (d: Date) => {
        const offset = d.getTimezoneOffset();
        const local = new Date(d.getTime() - offset * 60 * 1000);
        return local.toISOString().slice(0, 16);
      };

      const now = new Date();

      if (res.ok && json.data) {
        setStaffTimelineConfig(json.data);
        setIsStaffManuallyClosed(json.data.is_manually_closed || false);

        const openTime = new Date(json.data.open_date);
        const closeTime = new Date(json.data.close_date);

        const isEpoch = openTime.getFullYear() <= 1970;
        const isCurrentlyClosed =
          now < openTime || now > closeTime || json.data.is_manually_closed;

        if (isEpoch || isCurrentlyClosed) {
          setStaffOpenDate(formatLocal(now));
          setStaffCloseDate(
            formatLocal(new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000))
          );
        } else {
          setStaffOpenDate(formatLocal(openTime));
          setStaffCloseDate(formatLocal(closeTime));
        }
      } else {
        // If window is unconfigured or closed, default open date & time to current date & time
        setStaffOpenDate(formatLocal(now));
        setStaffCloseDate(
          formatLocal(new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000))
        );
      }
    } catch (e) {
      console.error("Failed to load staff timeline:", e);
    }
  };

  const loadLayoutConfig = async (year: string) => {
    setLayoutLoading(true);
    try {
      const res = await fetch(
        `/api/admin/certificate-layout?convocation_year=${year}`,
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setLayoutConfig(json.data);
      } else {
        setErrorMsg(
          json.error || "Failed to load certificate layout settings.",
        );
      }
    } catch (err) {
      setErrorMsg("Failed to connect to certificate layout configuration API.");
    } finally {
      setLayoutLoading(false);
    }
  };

  const loadApprovedStudents = async () => {
    setApprovedStudentsLoading(true);
    try {
      const res = await fetch(
        `/api/admin/review?status=Approved&convocationYear=${activeConvocationYear}`,
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setApprovedStudents(json.data);
      }
    } catch (err) {
      console.error("Failed to load approved students for mock certificate:", err);
    } finally {
      setApprovedStudentsLoading(false);
    }
  };

  const filteredMockStudents = React.useMemo(() => {
    return approvedStudents.filter((st) => {
      const q = mockSearchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        (st.full_name || "").toLowerCase().includes(q) ||
        (st.name_with_initials || "").toLowerCase().includes(q) ||
        (st.registration_no || "").toLowerCase().includes(q) ||
        (st.index_no || "").toLowerCase().includes(q);

      const matchFaculty =
        mockFacultyFilter === "all" || st.faculty === mockFacultyFilter;

      const matchDegree =
        mockDegreeFilter === "all" || st.degree_code === mockDegreeFilter;

      return matchSearch && matchFaculty && matchDegree;
    });
  }, [approvedStudents, mockSearchQuery, mockFacultyFilter, mockDegreeFilter]);

  const updateLayoutField = (key: string, value: any) => {
    setLayoutConfig((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveLayoutConfig = async () => {
    if (!layoutConfig) return;
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/admin/certificate-layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          convocation_year: activeConvocationYear,
          layout_data: layoutConfig,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSuccessMsg(
          `Certificate layout settings for ${activeConvocationYear} saved successfully.`,
        );
        setLayoutConfig(json.data);
      } else {
        setErrorMsg(
          json.error || "Failed to save certificate layout configuration.",
        );
      }
    } catch (err) {
      setErrorMsg("Network error saving layout configuration.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetLayoutConfig = async () => {
    showConfirm(
      "Reset Layout Configuration",
      `Are you sure you want to reset the layout coordinates and texts for ${activeConvocationYear} to system defaults?`,
      async () => {
        setLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
          const res = await fetch("/api/admin/certificate-layout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              convocation_year: activeConvocationYear,
              layout_data: {},
            }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            setSuccessMsg(
              "Certificate layout coordinates reset to system defaults.",
            );
            setLayoutConfig(json.data);
          } else {
            setErrorMsg(json.error || "Failed to reset layout coordinates.");
          }
        } catch (err) {
          setErrorMsg("Network error resetting layout configuration.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const loadStudents = async (force = false) => {
    const currentKey = `${filterFaculty}|${filterDegreeId}|${filterStatus}|${filterAttending}|${filterResponseStatus}|${filterConvocationYear}`;
    if (!force && lastLoadedStudentsKey.current === currentKey && students.length > 0) {
      return;
    }
    const query = new URLSearchParams();
    if (filterFaculty) query.append("faculty", filterFaculty);
    if (filterDegreeId) query.append("degreeId", filterDegreeId);
    if (filterStatus) query.append("status", filterStatus);
    if (filterAttending) query.append("attending", filterAttending);
    if (filterResponseStatus)
      query.append("responseStatus", filterResponseStatus);
    if (filterConvocationYear)
      query.append("convocationYear", filterConvocationYear);
    query.append("emailSent", "true");

    const res = await fetch(`/api/admin/review?${query.toString()}`, force ? { headers: { 'x-force-refetch': 'true' } } : undefined);
    const json = await res.json();
    if (res.ok) {
      lastLoadedStudentsKey.current = currentKey;
      const emailSentStudents = json.data;

      // Sort: Ready-to-approve (submitted & not approved) first, then unsubmitted, then approved.
      const sortedStudents = [...emailSentStudents].sort((a: any, b: any) => {
        const aApproved = a.verification_status === "Approved";
        const bApproved = b.verification_status === "Approved";
        if (aApproved !== bApproved) {
          return aApproved ? 1 : -1;
        }

        if (!aApproved) {
          const aConfirmed = a.attendance_confirmed === true;
          const bConfirmed = b.attendance_confirmed === true;
          if (aConfirmed !== bConfirmed) {
            return aConfirmed ? -1 : 1;
          }
        }

        return (a.registration_no || "").localeCompare(b.registration_no || "");
      });

      setStudents((prevStudents: any[]) => {
        if (JSON.stringify(prevStudents) === JSON.stringify(sortedStudents)) {
          return prevStudents;
        }
        return sortedStudents;
      });

      if (sortedStudents.length > 0) {
        setSelectedStudent((prevSelected: any) => {
          if (
            !prevSelected ||
            !sortedStudents.some((s: any) => s.id === prevSelected.id)
          ) {
            return sortedStudents[0];
          }
          const freshSelected = sortedStudents.find(
            (s: any) => s.id === prevSelected.id,
          );
          if (freshSelected) {
            if (JSON.stringify(prevSelected) === JSON.stringify(freshSelected)) {
              return prevSelected;
            }
            return freshSelected;
          }
          return prevSelected;
        });
      } else {
        setSelectedStudent(null);
      }
    }
  };

  const loadIngestStudents = async (force = false) => {
    const currentKey = activeConvocationYear;
    if (!force && lastLoadedIngestKey.current === currentKey && ingestStudents.length > 0) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/review?convocationYear=${activeConvocationYear}`,
        force ? { headers: { 'x-force-refetch': 'true' } } : undefined
      );
      const json = await res.json();
      if (res.ok && json.success) {
        lastLoadedIngestKey.current = currentKey;
        setIngestStudents((prev: any[]) => {
          if (JSON.stringify(prev) === JSON.stringify(json.data)) return prev;
          return json.data;
        });
      }
    } catch (err) {
      console.error("Failed to load ingest students:", err);
    }
  };

  const refreshAllStudentData = () => {
    clearFetchCache();
    loadStudents(true);
    loadIngestStudents(true);
    loadRegistryStudents(true);
    loadRegistryStatus();
    loadDispatcherStudents(true);
    loadEmailsSentCount();
  };

  const handleOverrideAttendance = async (studentId: string, newPreference: boolean | string | null) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/review", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: studentId,
          attending_convocation: newPreference,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Convocation attendance override saved successfully.");
        setSelectedStudent((prev: any) => {
          if (prev && prev.id === studentId) {
            return {
              ...prev,
              attending_convocation: newPreference,
              ...(newPreference === false || newPreference === 'false' || newPreference === 'postponed' || newPreference === null ? {
                session_number: null,
                seat_number: null,
                certificate_number: null
              } : {})
            };
          }
          return prev;
        });
        refreshAllStudentData();
      } else {
        triggerAlert(false, json.error || "Failed to update attendance preference.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOverrideSpelling = async (studentId: string, newSpelling: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/review", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: studentId,
          name_correction_request: newSpelling || null,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Spelling correction request override saved successfully.");
        setSelectedStudent((prev: any) => {
          if (prev && prev.id === studentId) {
            return {
              ...prev,
              name_correction_request: newSpelling || null,
            };
          }
          return prev;
        });
        refreshAllStudentData();
      } else {
        triggerAlert(false, json.error || "Failed to update spelling correction request.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSpelling = () => {
    if (!selectedStudent) return;
    const inputVal = spellingInputValue.trim();
    const prevVal = selectedStudent.name_correction_request || "";
    if (inputVal !== prevVal) {
      showConfirm(
        "Override Spelling Correction",
        `Are you sure you want to change the spelling correction request for this student to "${inputVal || "None"}"? This will save the value instantly to the database.`,
        async () => {
          await handleOverrideSpelling(selectedStudent.id, inputVal);
          setIsEditingSpelling(false);
        }
      );
    } else {
      setIsEditingSpelling(false);
    }
  };

  // Reset visible count to 100 on filter changes for infinite scroll
  useEffect(() => { setVisibleCount(100); }, [auditSearch, filterFaculty, filterDegreeId, filterStatus, filterAttending, filterResponseStatus]);
  useEffect(() => { setVisibleRegistryCount(100); }, [registrySearch, registryFaculty, registryDegree, registrySession, registryAttendance, registryYear, registryClass]);
  useEffect(() => { setVisibleIngestCount(100); }, [ingestSearchIndex, ingestFacultyFilter, ingestDegreeFilter]);
  useEffect(() => { setVisibleDispatcherCount(100); }, [dispatchSearchRegNo, dispatchFacultyFilter, dispatchDegreeFilter, dispatchStatusFilter, dispatchResponseFilter, dispatchType]);
  useEffect(() => { setVisibleAuditLogsCount(50); }, [logSearchActor, logSearchQuery, logSearchAction, logSearchSeverity, logSearchEventType, logDateFrom, logDateTo]);

  const isFetchingAuditLogsRef = React.useRef(false);

  const loadAuditLogs = async (isBackground = false) => {
    if (isBackground) {
      // Background sync: only fetch newest 10 logs and prepend any new items cleanly without resetting loaded logs
      if (isFetchingAuditLogsRef.current) return;
      try {
        const res = await fetch("/api/admin/logs?limit=10&offset=0");
        if (!res.ok) return;
        const json = await res.json();
        if (!json.success || !json.data) return;

        const newestLogs = json.data;
        setAuditLogs((prevLogs: any[]) => {
          const existingIds = new Set(prevLogs.map((l: any) => l.id));
          const newItems = newestLogs.filter((l: any) => !existingIds.has(l.id));
          if (newItems.length === 0) return prevLogs;
          return [...newItems, ...prevLogs];
        });
      } catch (err) {
        console.error("Background audit log sync error:", err);
      }
      return;
    }

    try {
      // 1. Instantly load first 50 logs
      const initialRes = await fetch("/api/admin/logs?limit=50&offset=0");
      if (!initialRes.ok) return;
      const initialJson = await initialRes.json();
      if (!initialJson.success) return;

      const initialLogs = initialJson.data || [];
      const hasMore = initialJson.hasMore;
      const totalCount = initialJson.totalCount || initialLogs.length;

      setAuditLogs(initialLogs);

      // 2. If there are more logs, load the rest progressively in background chunks slowly
      if (hasMore && !isFetchingAuditLogsRef.current) {
        isFetchingAuditLogsRef.current = true;
        let currentOffset = initialLogs.length;
        const chunkSize = 100;

        const fetchRemainingSlowly = async () => {
          while (currentOffset < totalCount) {
            // 350ms delay between fetches to load remaining logs slowly without UI lag
            await new Promise((resolve) => setTimeout(resolve, 350));

            try {
              const res = await fetch(`/api/admin/logs?limit=${chunkSize}&offset=${currentOffset}`);
              if (!res.ok) break;
              const json = await res.json();
              if (!json.success || !json.data || json.data.length === 0) break;

              const nextBatch = json.data;
              currentOffset += nextBatch.length;

              setAuditLogs((prevLogs: any[]) => {
                const existingIds = new Set(prevLogs.map((l: any) => l.id));
                const newItems = nextBatch.filter((l: any) => !existingIds.has(l.id));
                if (newItems.length === 0) return prevLogs;
                return [...prevLogs, ...newItems];
              });

              if (!json.hasMore) break;
            } catch (err) {
              console.error("Progressive audit logs fetch error:", err);
              break;
            }
          }
          isFetchingAuditLogsRef.current = false;
        };

        fetchRemainingSlowly();
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
      isFetchingAuditLogsRef.current = false;
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    showConfirm(
      "Delete Student Record",
      "Are you sure you want to delete this student from the system? This action is permanent and will delete all their records.",
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/review", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ studentId }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, "Student deleted successfully.");
            refreshAllStudentData();
          } else {
            triggerAlert(false, json.error || "Failed to delete student.");
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleBulkDeleteStudents = async () => {
    if (selectedIngestStudents.length === 0) return;
    showConfirm(
      "Bulk Delete Students",
      `Are you sure you want to delete the ${selectedIngestStudents.length} selected students? This action is permanent and will delete all their records.`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/review", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ studentIds: selectedIngestStudents }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(
              true,
              `${selectedIngestStudents.length} students deleted successfully.`,
            );
            setSelectedIngestStudents([]);
            refreshAllStudentData();
          } else {
            triggerAlert(false, json.error || "Failed to delete students.");
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const deferredIngestSearchIndex = React.useDeferredValue(ingestSearchIndex);
  const filteredIngestStudents = React.useMemo(() => {
    const query = deferredIngestSearchIndex.toLowerCase().trim();
    return ingestStudents.filter((s) => {
      if (ingestFacultyFilter && s.faculty !== ingestFacultyFilter)
        return false;
      if (ingestDegreeFilter && s.degree_id !== ingestDegreeFilter)
        return false;
      if (query) {
        return (
          (s.registration_no || "").toLowerCase().includes(query) ||
          (s.index_no || "").toLowerCase().includes(query) ||
          (s.full_name || "").toLowerCase().includes(query) ||
          (s.name_with_initials || "").toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [
    ingestStudents,
    ingestFacultyFilter,
    ingestDegreeFilter,
    deferredIngestSearchIndex,
  ]);

  const loadSessionAllocations = async () => {
    try {
      const url = activeConvocationYear
        ? `/api/admin/sessions?convocationYear=${activeConvocationYear}`
        : "/api/admin/sessions";
      const res = await fetch(url);
      const json = await res.json();
      if (res.ok && json.success) {
        setSessionAllocations((prev: any[]) => {
          if (JSON.stringify(prev) === JSON.stringify(json.data)) return prev;
          return json.data;
        });
      }
    } catch (err) {
      console.error("Failed to load session allocations:", err);
    }
  };

  const loadPrintStatus = async () => {
    const res = await fetch("/api/admin/certificates");
    const json = await res.json();
    if (res.ok) {
      setPrintStatus((prev: any) => {
        if (JSON.stringify(prev) === JSON.stringify(json.data)) return prev;
        return json.data;
      });
    }
  };

  const loadPassStatus = async () => {
    try {
      const res = await fetch(`/api/admin/student-passes?t=${Date.now()}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.data) {
        setPassStatus((prev: any) => {
          // Never let a server 'idle' clobber a local 'completed' that still has a download link
          if (prev?.status === "completed" && prev?.outputPath && json.data.status === "idle") {
            return prev;
          }
          if (JSON.stringify(prev) === JSON.stringify(json.data)) return prev;
          return json.data;
        });
      }
    } catch (err) {
      console.error("Failed to load pass status:", err);
    }
  };

  const loadStaff = async () => {
    try {
      const res = await fetch("/api/admin/staff");
      const json = await res.json();
      if (res.ok && json.success) {
        setStaffList((prev: any[]) => {
          if (JSON.stringify(prev) === JSON.stringify(json.data)) return prev;
          return json.data;
        });
      }
    } catch (err) {
      console.error("Failed to load staff list:", err);
    }
  };

  const loadFaculties = async () => {
    try {
      const res = await fetch("/api/admin/faculties");
      const json = await res.json();
      if (res.ok && json.success) setFacultiesList(json.data);
    } catch (err) {
      console.error("Failed to load faculties:", err);
    }
  };

  const loadConvocationSessions = async () => {
    try {
      const res = await fetch("/api/admin/convocation-sessions");
      const json = await res.json();
      if (res.ok && json.success) setConvocationSessions(json.data);
    } catch (err) {
      console.error("Failed to load sessions:", err);
    }
  };

  const loadConvocationYears = async () => {
    try {
      const res = await fetch("/api/admin/active-session");
      const json = await res.json();
      if (res.ok && json.success) setConvocationYears(json.data);
    } catch (err) {
      console.error("Failed to load convocation years:", err);
    }
  };

  const loadEmailTemplates = async () => {
    try {
      const res = await fetch("/api/admin/email-templates");
      const json = await res.json();
      if (res.ok && json.success) {
        setEmailTemplates(json.data);
        const current = json.data.find(
          (t: any) => t.template_key === selectedTemplateKey,
        );
        if (current) {
          setTemplateSubject(current.subject);
          setTemplateBody(current.body);
          setInitialTemplateBody(wrapPlaceholdersInHtml(current.body));
        }
      }
    } catch (err) {
      console.error("Failed to load email templates:", err);
    }
  };

  // Fetch certificate layout config when tab or year changes
  useEffect(() => {
    if (
      staffUser &&
      (activeTab === "print" || activeTab === "cert_layout") &&
      activeConvocationYear
    ) {
      loadLayoutConfig(activeConvocationYear);
    }
  }, [staffUser, activeTab, activeConvocationYear]);

  // Load approved students when layout editor is opened
  useEffect(() => {
    if (staffUser && showCertLayoutEditor && activeConvocationYear) {
      loadApprovedStudents();
    }
  }, [staffUser, showCertLayoutEditor, activeConvocationYear]);

  // Fetch static metadata and dashboard config once authenticated
  useEffect(() => {
    if (staffUser) {
      loadDegrees();
      loadTimeline();
      loadStaffTimeline();
      loadFaculties();
      loadConvocationYears();
      loadRegistryStatus();
      loadConvocationSessions();
      loadSessionAllocations();
      loadDashboardCounts(activeConvocationYear);
    }
  }, [staffUser, activeConvocationYear]);

  // Fetch students for Split Audit Center only when Audit tab is active and filters change
  useEffect(() => {
    if (staffUser && activeTab === "audit") {
      loadStudents();
    }
  }, [
    staffUser,
    activeTab,
    filterFaculty,
    filterDegreeId,
    filterStatus,
    filterAttending,
    filterResponseStatus,
    filterConvocationYear,
  ]);

  // Fetch session allocations when Seating or Session Allocation tab is active or year changes
  useEffect(() => {
    if (
      staffUser &&
      (activeTab === "seating" || activeTab === "session_allocation")
    ) {
      loadSessionAllocations();
    }
  }, [staffUser, activeTab, activeConvocationYear]);

  // Fetch print/certificate status only when relevant tabs are active
  useEffect(() => {
    if (staffUser && (activeTab === "print" || activeTab === "cert_layout")) {
      loadPrintStatus();
    }
  }, [staffUser, activeTab]);

  // Fetch pass generation status only when Student Passes tab is active
  useEffect(() => {
    if (staffUser && activeTab === "student_passes") {
      loadPassStatus();
    }
  }, [staffUser, activeTab]);

  // Fetch system audit logs only when Audit Logs tab is active
  useEffect(() => {
    if (staffUser && activeTab === "audit_logs") {
      loadAuditLogs();
    }
  }, [staffUser, activeTab]);

  // Fetch email templates/pass layouts when Email Templates, Student Passes, or Pass Layout tab is active
  useEffect(() => {
    if (staffUser && (activeTab === "email_templates" || activeTab === "student_passes" || activeTab === "pass_layout")) {
      loadEmailTemplates();
    }
  }, [staffUser, activeTab]);

  // Sync email template subject/body locally when selectedTemplateKey changes, avoiding network calls
  useEffect(() => {
    if (emailTemplates && emailTemplates.length > 0) {
      const current = emailTemplates.find(
        (t: any) => t.template_key === selectedTemplateKey,
      );
      if (current) {
        setTemplateSubject(current.subject);
        setTemplateBody(current.body);
        setInitialTemplateBody(wrapPlaceholdersInHtml(current.body));
      }
    }
  }, [emailTemplates, selectedTemplateKey]);

  // Fetch staff list only when Accounts tab is active for Admin
  useEffect(() => {
    if (staffUser && staffUser.role === "Administrator" && activeTab === "accounts") {
      loadStaff();
    }
  }, [staffUser, activeTab]);

  // Periodic polling for PDF worker status
  useEffect(() => {
    let interval: any;
    if (printStatus?.status === "processing") {
      interval = setInterval(() => {
        loadPrintStatus();
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [printStatus?.status]);

  // Periodic polling for Student Pass PDF worker status
  useEffect(() => {
    let interval: any;
    if (passStatus?.status === "processing") {
      loadPassStatus();
      interval = setInterval(() => {
        loadPassStatus();
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [passStatus?.status]);

  // Periodic real-time background sync for active tab list & status badges
  useEffect(() => {
    if (!staffUser) return;

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;

      loadRegistryStatus();

      if (activeTab === "audit") {
        loadStudents(true);
      } else if (activeTab === "dispatch") {
        loadDispatcherStudents(true);
        loadEmailsSentCount();
      } else if (activeTab === "ingest") {
        loadIngestStudents(true);
      } else if (activeTab === "seating" || activeTab === "session_allocation") {
        loadSessionAllocations();
      } else if (activeTab === "accounts" && staffUser.role === "Administrator") {
        loadStaff();
      } else if (activeTab === "audit_logs") {
        loadAuditLogs(true);
      } else if (activeTab === "print" || activeTab === "cert_layout") {
        loadPrintStatus();
      } else if (activeTab === "student_passes") {
        // Only poll in background loop while processing (completed/failed states are stable)
        if (passStatus?.status === "processing") {
          loadPassStatus();
        }
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [
    staffUser,
    activeTab,
    filterFaculty,
    filterDegreeId,
    filterStatus,
    filterAttending,
    filterResponseStatus,
    filterConvocationYear,
    activeConvocationYear,
  ]);

  // Sync pass templates when selected key changes
  useEffect(() => {
    if (emailTemplates && emailTemplates.length > 0) {
      const current = emailTemplates.find(
        (t: any) => t.template_key === selectedPassTemplateKey
      );
      if (current) {
        setPassTemplateSubject(current.subject);
        setPassTemplateBody(current.body);
        setInitialPassTemplateBody(wrapPlaceholdersInHtml(current.body));
      }
    }
  }, [selectedPassTemplateKey, emailTemplates]);

  // Set default template keys when changing workspace tabs
  useEffect(() => {
    if (activeTab === "student_passes" || activeTab === "pass_layout") {
      setSelectedTemplateKey("pass_page_1");
      setSelectedPassTemplateKey("pass_page_1");
      setShowPassLayoutEditor(true);
    } else if (activeTab === "email_templates") {
      setSelectedTemplateKey("magic_link");
    } else if (activeTab === "cert_layout") {
      setShowCertLayoutEditor(true);
    }
  }, [activeTab]);

  // Sync pass printing date/time overrides when convocationSessions loads
  useEffect(() => {
    if (convocationSessions) {
      const overrides: Record<string, { passDate: string; passTime: string }> = {};
      convocationSessions.forEach((sess) => {
        overrides[sess.id] = {
          passDate: sess.pass_date || sess.session_date || "",
          passTime: sess.pass_time || sess.session_time || "",
        };
      });
      setPassSessionOverrides(overrides);
    }
  }, [convocationSessions]);

  const handleSavePassDates = async () => {
    setLoading(true);
    try {
      for (const sess of convocationSessions) {
        const override = passSessionOverrides[sess.id];
        if (override) {
          const res = await fetch("/api/admin/convocation-sessions", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: sess.id,
              passDate: override.passDate,
              passTime: override.passTime,
            }),
          });
          if (!res.ok) {
            const json = await res.json();
            throw new Error(json.error || `Failed to save for Session ${sess.session_number}`);
          }
        }
      }
      triggerAlert(true, "Pass printing dates and times updated successfully.");
      loadConvocationSessions();
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadRegistryStudents = async (force = false) => {
    const currentKey = `${registryYear || activeConvocationYear}|${registryFaculty}|${registryDegree}|${registrySession}|${registryAttendance}|${registryClass}`;
    if (!force && lastLoadedRegistryKey.current === currentKey && registryStudents.length > 0) {
      return;
    }
    const query = new URLSearchParams();
    query.append("convocationYear", registryYear || activeConvocationYear);
    if (registryFaculty) query.append("faculty", registryFaculty);
    if (registryDegree) query.append("degreeId", registryDegree);
    if (registrySession) query.append("session", registrySession);
    if (registryAttendance) query.append("attending", registryAttendance);
    if (registryClass) query.append("class", registryClass);

    try {
      const res = await fetch(
        `/api/admin/review?${query.toString()}`,
        force ? { headers: { 'x-force-refetch': 'true' } } : undefined
      );
      const json = await res.json();
      if (res.ok && json.success) {
        lastLoadedRegistryKey.current = currentKey;
        const sortedRegistry = [...json.data].sort((a: any, b: any) => {
          const aPost = a.attending_convocation === 'postponed' ? 1 : 0;
          const bPost = b.attending_convocation === 'postponed' ? 1 : 0;
          return aPost - bPost;
        });
        setRegistryStudents((prev: any[]) => {
          if (JSON.stringify(prev) === JSON.stringify(sortedRegistry)) return prev;
          return sortedRegistry;
        });
      }
    } catch (err) {
      console.error("Failed to load registry students:", err);
    }
  };

  // ─── DOCUMENT 1: Graduation List Word Document ───────────────────────────
  const generateGraduationListDocx = async () => {
    const allStudents = filteredRegistryStudents;

    // Helper: determine if a degree is a bachelor's
    const isBachelors = (degreeName: string) => {
      const name = (degreeName || "").toLowerCase();
      // If it explicitly says "bachelor" or "bsc" or "ba" or "bba" or "btech", it is a bachelor's degree
      if (
        /bachelor|bsc|b\.sc|ba\b|b\.a|bba|b\.b\.a|btech|b\.tech/i.test(name)
      ) {
        return true;
      }
      // If it contains words indicating postgraduate, diploma, or certificate, it is NOT a bachelor's degree
      if (
        /diploma|certificate|postgraduate|master|doctor|pgd|phd/i.test(name)
      ) {
        return false;
      }
      // Default: assume it is a bachelor's degree
      return true;
    };

    // Sort class order for attending
    const CLASS_ORDER: Record<string, number> = {
      "First Class": 0,
      "Second Class (Upper Division)": 1,
      "Second Class Upper": 1,
      "Second Class (Lower Division)": 2,
      "Second Class Lower": 2,
      Pass: 3,
      General: 3,
    };

    const normaliseClass = (cls: string | null | undefined): string => {
      if (!cls) return "Pass";
      const c = cls.trim();
      if (/first/i.test(c)) return "First Class";
      if (/upper/i.test(c)) return "Second Class (Upper Division)";
      if (/lower/i.test(c)) return "Second Class (Lower Division)";
      if (/pass|general/i.test(c)) return "Pass";
      return "Pass";
    };

    // Group students by faculty → degree
    const byFaculty: Record<string, Record<string, any[]>> = {};
    for (const st of allStudents) {
      const fac = st.faculty || "Unknown Faculty";
      const deg = st.degree_name_en || "Unknown Degree";
      if (!byFaculty[fac]) byFaculty[fac] = {};
      if (!byFaculty[fac][deg]) byFaculty[fac][deg] = [];
      byFaculty[fac][deg].push(st);
    }

    const sortedFaculties = Object.keys(byFaculty).sort();
    const docChildren: (Paragraph | DocxTable)[] = [];

    const makePara = (
      text: string,
      opts: {
        bold?: boolean;
        size?: number;
        allCaps?: boolean;
        center?: boolean;
        underline?: boolean;
        color?: string;
        spaceBefore?: number;
        spaceAfter?: number;
        indent?: number;
      } = {},
    ) =>
      new Paragraph({
        alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: {
          before: (opts.spaceBefore ?? 0) * 20,
          after: (opts.spaceAfter ?? 0) * 20,
        },
        indent: opts.indent ? { left: opts.indent * 20 } : undefined,
        children: [
          new TextRun({
            text,
            bold: opts.bold,
            size: (opts.size ?? 11) * 2,
            allCaps: opts.allCaps,
            underline: opts.underline ? {} : undefined,
            color: opts.color,
          }),
        ],
      });

    const borderNone = { style: BorderStyle.NONE, size: 0, color: "auto" };

    const makeStudentRowTable = (indexStr: string, name: string, certNum?: string | null) => {
      return new DocxTable({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: borderNone,
          bottom: borderNone,
          left: borderNone,
          right: borderNone,
          insideHorizontal: borderNone,
          insideVertical: borderNone,
        },
        rows: [
          new DocxTableRow({
            children: [
              new DocxTableCell({
                width: { size: 10, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.TOP,
                borders: { top: borderNone, bottom: borderNone, left: borderNone, right: borderNone },
                children: [
                  new Paragraph({
                    spacing: { before: 10, after: 10 },
                    children: [new TextRun({ text: indexStr, size: 22, bold: true })],
                  }),
                ],
              }),
              new DocxTableCell({
                width: { size: 70, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.TOP,
                borders: { top: borderNone, bottom: borderNone, left: borderNone, right: borderNone },
                children: [
                  new Paragraph({
                    spacing: { before: 10, after: 10 },
                    children: [new TextRun({ text: name, size: 22 })],
                  }),
                ],
              }),
              new DocxTableCell({
                width: { size: 20, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.TOP,
                borders: { top: borderNone, bottom: borderNone, left: borderNone, right: borderNone },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    spacing: { before: 10, after: 10 },
                    children: [new TextRun({ text: certNum ? String(certNum) : "", size: 22 })],
                  }),
                ],
              }),
            ],
          }),
        ],
      });
    };

    const sortByCertificateNumber = (list: any[]) => {
      return [...list].sort((a, b) => {
        const certA =
          a.certificate_number !== null && a.certificate_number !== undefined && String(a.certificate_number).trim() !== ""
            ? parseInt(String(a.certificate_number).replace(/\D/g, ""), 10) || 0
            : 999999;
        const certB =
          b.certificate_number !== null && b.certificate_number !== undefined && String(b.certificate_number).trim() !== ""
            ? parseInt(String(b.certificate_number).replace(/\D/g, ""), 10) || 0
            : 999999;
        if (certA !== certB) return certA - certB;
        const regA = a.registration_no || a.index_no || "";
        const regB = b.registration_no || b.index_no || "";
        return regA.localeCompare(regB);
      });
    };

    for (const faculty of sortedFaculties) {
      const degreeMap = byFaculty[faculty];
      const sortedDegrees = Object.keys(degreeMap).sort();

      // ── Standalone Faculty Cover / Divider Page ──
      if (docChildren.length > 0) {
        docChildren.push(new Paragraph({ pageBreakBefore: true, children: [] }));
      }
      docChildren.push(
        makePara(faculty.toUpperCase(), {
          bold: true,
          size: 22,
          center: true,
          spaceBefore: 240,
          spaceAfter: 12,
        }),
      );
      docChildren.push(new Paragraph({ pageBreakBefore: true, children: [] }));

      // ── Existing Faculty Heading ──
      docChildren.push(
        makePara(faculty.toUpperCase(), {
          bold: true,
          size: 14,
          center: true,
          spaceBefore: 20,
          spaceAfter: 4,
        }),
      );
      docChildren.push(
        makePara(`Presented by the Dean / ${faculty}`, {
          size: 11,
          center: true,
          spaceAfter: 12,
        }),
      );

      for (const degreeName of sortedDegrees) {
        const students = degreeMap[degreeName];
        const attending = students.filter(
          (s) =>
            s.attending_convocation === true ||
            s.attending_convocation === "true" ||
            s.attending_convocation === "attending" ||
            s.attending_convocation === null ||
            s.attending_convocation === undefined,
        );
        const inAbsentia = students.filter(
          (s) =>
            s.attending_convocation === false ||
            s.attending_convocation === "false" ||
            s.attending_convocation === "in_absentia",
        );

        // Degree heading
        docChildren.push(
          makePara(degreeName.toUpperCase(), {
            bold: true,
            size: 12,
            underline: true,
            spaceBefore: 10,
            spaceAfter: 6,
          }),
        );

        if (isBachelors(degreeName)) {
          // ── ATTENDING sections ──
          const classGroups: Record<string, any[]> = {
            "First Class": [],
            "Second Class (Upper Division)": [],
            "Second Class (Lower Division)": [],
            Pass: [],
          };
          for (const st of attending) {
            const cls = normaliseClass(st.class || st.degree_class);
            classGroups[cls]?.push(st);
          }

          for (const [cls, list] of Object.entries(classGroups)) {
            docChildren.push(
              makePara(cls.toUpperCase(), {
                bold: true,
                size: 11,
                spaceBefore: 6,
                spaceAfter: 3,
              }),
            );
            if (list.length === 0) {
              docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
            } else {
              const sortedList = sortByCertificateNumber(list);
              sortedList.forEach((st, i) => {
                const name = st.full_name || st.name_with_initials || "";
                docChildren.push(
                  makeStudentRowTable(
                    String(i + 1).padStart(3, "0"),
                    name,
                    st.certificate_number,
                  ) as any,
                );
              });
            }
          }

          // ── IN ABSENTIA ──
          docChildren.push(
            makePara("IN ABSENTIA", {
              bold: true,
              size: 11,
              color: "555555",
              spaceBefore: 10,
              spaceAfter: 4,
            }),
          );

          const absentiaGroups: Record<string, any[]> = {
            "First Class": [],
            "Second Class (Upper Division)": [],
            "Second Class (Lower Division)": [],
            Pass: [],
          };
          for (const st of inAbsentia) {
            const cls = normaliseClass(st.class || st.degree_class);
            absentiaGroups[cls]?.push(st);
          }

          for (const [cls, list] of Object.entries(absentiaGroups)) {
            docChildren.push(
              makePara(cls.toUpperCase(), {
                bold: true,
                size: 11,
                spaceBefore: 4,
                spaceAfter: 2,
              }),
            );
            if (list.length === 0) {
              docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
            } else {
              const sortedList = sortByCertificateNumber(list);
              sortedList.forEach((st, i) => {
                const name = st.full_name || st.name_with_initials || "";
                docChildren.push(
                  makeStudentRowTable(
                    String(i + 1).padStart(3, "0"),
                    name,
                    st.certificate_number,
                  ) as any,
                );
              });
            }
          }
        } else {
          // ── NON-BACHELOR: only PASS ──
          docChildren.push(
            makePara("PASS", {
              bold: true,
              size: 11,
              spaceBefore: 4,
              spaceAfter: 2,
            }),
          );
          if (attending.length === 0) {
            docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
          } else {
            const sortedList = sortByCertificateNumber(attending);
            sortedList.forEach((st, i) => {
              const name = st.full_name || st.name_with_initials || "";
              docChildren.push(
                makeStudentRowTable(
                  String(i + 1).padStart(3, "0"),
                  name,
                  st.certificate_number,
                ) as any,
              );
            });
          }

          // In Absentia PASS
          docChildren.push(
            makePara("IN ABSENTIA", {
              bold: true,
              size: 11,
              color: "555555",
              spaceBefore: 8,
              spaceAfter: 2,
            }),
          );
          docChildren.push(
            makePara("PASS", {
              bold: true,
              size: 11,
              spaceBefore: 2,
              spaceAfter: 2,
            }),
          );
          if (inAbsentia.length === 0) {
            docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
          } else {
            const sortedList = sortByCertificateNumber(inAbsentia);
            sortedList.forEach((st, i) => {
              const name = st.full_name || st.name_with_initials || "";
              docChildren.push(
                makeStudentRowTable(
                  String(i + 1).padStart(3, "0"),
                  name,
                  st.certificate_number,
                ) as any,
              );
            });
          }
        }
      }
    }


    const doc = new Document({
      sections: [
        {
          properties: {},
          children: docChildren,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `Graduation_List_${registryYear || activeConvocationYear}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    reader.readAsDataURL(blob);
  };

  // ─── DOCUMENT 2: Session Details List Word Document ─────────────────────────
  const generateSessionDetailsDocx = async () => {
    const allStudents = filteredRegistryStudents;
    if (allStudents.length === 0) return;

    // Helper: determine if a degree is a bachelor's
    const isBachelors = (degreeName: string) => {
      const name = (degreeName || "").toLowerCase();
      if (
        /bachelor|bsc|b\.sc|ba\b|b\.a|bba|b\.b\.a|btech|b\.tech/i.test(name)
      ) {
        return true;
      }
      if (
        /diploma|certificate|postgraduate|master|doctor|pgd|phd/i.test(name)
      ) {
        return false;
      }
      return true;
    };

    const normaliseClass = (cls: string | null | undefined): string => {
      if (!cls) return "Pass";
      const c = cls.trim();
      if (/first/i.test(c)) return "First Class";
      if (/upper/i.test(c)) return "Second Class (Upper Division)";
      if (/lower/i.test(c)) return "Second Class (Lower Division)";
      if (/pass|general/i.test(c)) return "Pass";
      return "Pass";
    };

    // Helper to map student to session key
    const getSessionKeyForStudent = (st: any): string | null => {
      if (st.session_number !== null && st.session_number !== undefined) {
        return `Session ${st.session_number}`;
      }
      // Fallback: check which session allocated this student's degree
      for (const sess of convocationSessions) {
        if (sess.allocatedDegrees && Array.isArray(sess.allocatedDegrees)) {
          const match = sess.allocatedDegrees.some((d: any) => {
            if (
              st.degree_id !== undefined &&
              st.degree_id !== null &&
              d.id !== undefined &&
              d.id !== null
            ) {
              return String(d.id) === String(st.degree_id);
            }
            const degName = (st.degree_name_en || "").trim().toLowerCase();
            return (
              (d.name_en && d.name_en.trim().toLowerCase() === degName) ||
              (d.degree_name_en &&
                d.degree_name_en.trim().toLowerCase() === degName) ||
              (d.degree_name &&
                d.degree_name.trim().toLowerCase() === degName) ||
              (d.title && d.title.trim().toLowerCase() === degName)
            );
          });
          if (match) {
            return `Session ${sess.session_number}`;
          }
        }
      }
      return null;
    };

    // Group students by Session Number -> Degree
    const bySession: Record<string, Record<string, any[]>> = {};
    for (const st of allStudents) {
      const sessKey = getSessionKeyForStudent(st);
      if (!sessKey) continue;
      const deg = st.degree_name_en || "Unknown Degree";
      if (!bySession[sessKey]) bySession[sessKey] = {};
      if (!bySession[sessKey][deg]) bySession[sessKey][deg] = [];
      bySession[sessKey][deg].push(st);
    }

    // Sort session keys: Session 1, Session 2 ...
    const sortedSessionKeys = Object.keys(bySession).sort((a, b) => {
      const numA = parseInt(a.replace(/\D/g, ""), 10);
      const numB = parseInt(b.replace(/\D/g, ""), 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      if (!isNaN(numA)) return -1;
      if (!isNaN(numB)) return 1;
      return a.localeCompare(b);
    });

    const docChildren: (Paragraph | DocxTable)[] = [];

    const makePara = (
      text: string,
      opts: {
        bold?: boolean;
        size?: number;
        allCaps?: boolean;
        center?: boolean;
        underline?: boolean;
        color?: string;
        spaceBefore?: number;
        spaceAfter?: number;
        indent?: number;
      } = {},
    ) =>
      new Paragraph({
        alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: {
          before: (opts.spaceBefore ?? 0) * 20,
          after: (opts.spaceAfter ?? 0) * 20,
        },
        indent: opts.indent ? { left: opts.indent * 20 } : undefined,
        children: [
          new TextRun({
            text,
            bold: opts.bold,
            size: (opts.size ?? 11) * 2,
            allCaps: opts.allCaps,
            underline: opts.underline ? {} : undefined,
            color: opts.color,
          }),
        ],
      });

    const borderNone = { style: BorderStyle.NONE, size: 0, color: "auto" };

    const makeStudentRowTable = (
      indexStr: string,
      name: string,
      certNum?: string | null,
    ) => {
      return new DocxTable({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: borderNone,
          bottom: borderNone,
          left: borderNone,
          right: borderNone,
          insideHorizontal: borderNone,
          insideVertical: borderNone,
        },
        rows: [
          new DocxTableRow({
            children: [
              new DocxTableCell({
                width: { size: 10, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.TOP,
                borders: { top: borderNone, bottom: borderNone, left: borderNone, right: borderNone },
                children: [
                  new Paragraph({
                    spacing: { before: 10, after: 10 },
                    children: [new TextRun({ text: indexStr, size: 22, bold: true })],
                  }),
                ],
              }),
              new DocxTableCell({
                width: { size: 70, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.TOP,
                borders: { top: borderNone, bottom: borderNone, left: borderNone, right: borderNone },
                children: [
                  new Paragraph({
                    spacing: { before: 10, after: 10 },
                    children: [new TextRun({ text: name, size: 22 })],
                  }),
                ],
              }),
              new DocxTableCell({
                width: { size: 20, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.TOP,
                borders: { top: borderNone, bottom: borderNone, left: borderNone, right: borderNone },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    spacing: { before: 10, after: 10 },
                    children: [new TextRun({ text: certNum ? String(certNum) : "", size: 22 })],
                  }),
                ],
              }),
            ],
          }),
        ],
      });
    };

    for (const sessKey of sortedSessionKeys) {
      const sessNum = parseInt(sessKey.replace(/\D/g, ""), 10);
      const matchedSession = !isNaN(sessNum)
        ? convocationSessions.find(
            (s: any) => Number(s.session_number) === sessNum,
          )
        : null;

      const degreeMap = bySession[sessKey];

      // Sort degrees in session: check if matchedSession has allocatedDegrees order
      let sortedDegrees: string[] = [];
      if (
        matchedSession?.allocatedDegrees &&
        Array.isArray(matchedSession.allocatedDegrees)
      ) {
        const orderMap = new Map<string, number>();
        matchedSession.allocatedDegrees.forEach((d: any, idx: number) => {
          if (d.id !== undefined && d.id !== null) orderMap.set(String(d.id), idx);
          if (d.name_en) orderMap.set(d.name_en.trim().toLowerCase(), idx);
          if (d.degree_name_en) orderMap.set(d.degree_name_en.trim().toLowerCase(), idx);
          if (d.degree_name) orderMap.set(d.degree_name.trim().toLowerCase(), idx);
          if (d.title) orderMap.set(d.title.trim().toLowerCase(), idx);
          if (d.code) orderMap.set(d.code.trim().toLowerCase(), idx);
        });

        sortedDegrees = Object.keys(degreeMap).sort((a, b) => {
          const listA = degreeMap[a] || [];
          const listB = degreeMap[b] || [];
          const sampleA = listA[0];
          const sampleB = listB[0];

          let idxA = 999;
          let idxB = 999;

          if (
            sampleA?.degree_id !== undefined &&
            sampleA?.degree_id !== null &&
            orderMap.has(String(sampleA.degree_id))
          ) {
            idxA = orderMap.get(String(sampleA.degree_id))!;
          } else if (orderMap.has(a.trim().toLowerCase())) {
            idxA = orderMap.get(a.trim().toLowerCase())!;
          }

          if (
            sampleB?.degree_id !== undefined &&
            sampleB?.degree_id !== null &&
            orderMap.has(String(sampleB.degree_id))
          ) {
            idxB = orderMap.get(String(sampleB.degree_id))!;
          } else if (orderMap.has(b.trim().toLowerCase())) {
            idxB = orderMap.get(b.trim().toLowerCase())!;
          }

          if (idxA !== idxB) return idxA - idxB;
          return a.localeCompare(b);
        });
      } else {
        sortedDegrees = Object.keys(degreeMap).sort();
      }

      // ── Standalone Session Cover / Divider Page ──
      if (docChildren.length > 0) {
        docChildren.push(new Paragraph({ pageBreakBefore: true, children: [] }));
      }
      docChildren.push(
        makePara(sessKey.toUpperCase(), {
          bold: true,
          size: 22,
          center: true,
          spaceBefore: 240,
          spaceAfter: 12,
        }),
      );
      if (matchedSession?.session_date || matchedSession?.session_time) {
        const dateStr = matchedSession.session_date
          ? formatSessionDate(matchedSession.session_date)
          : "";
        const timeStr = matchedSession.session_time
          ? formatSessionTime(matchedSession.session_time)
          : "";
        const subtitle = [dateStr, timeStr].filter(Boolean).join(" | ");
        if (subtitle) {
          docChildren.push(
            makePara(subtitle, {
              size: 13,
              center: true,
              color: "555555",
              spaceAfter: 20,
            }),
          );
        }
      }
      docChildren.push(new Paragraph({ pageBreakBefore: true, children: [] }));

      // ── Session Heading ──
      docChildren.push(
        makePara(sessKey.toUpperCase(), {
          bold: true,
          size: 14,
          center: true,
          spaceBefore: 20,
          spaceAfter: 4,
        }),
      );
      if (matchedSession?.session_name) {
        docChildren.push(
          makePara(matchedSession.session_name, {
            size: 11,
            center: true,
            spaceAfter: 12,
          }),
        );
      } else {
        docChildren.push(
          makePara("Seating Allocation & Degree Details", {
            size: 11,
            center: true,
            spaceAfter: 12,
          }),
        );
      }

      for (const degreeName of sortedDegrees) {
        const students = degreeMap[degreeName];

        const attending = students.filter(
          (s) =>
            s.attending_convocation === true ||
            s.attending_convocation === "true" ||
            s.attending_convocation === "attending" ||
            s.attending_convocation === null ||
            s.attending_convocation === undefined,
        );
        const inAbsentia = students.filter(
          (s) =>
            s.attending_convocation === false ||
            s.attending_convocation === "false" ||
            s.attending_convocation === "in_absentia",
        );

        // Sort function by certificate_number ASC (instead of seat_number)
        const sortByCertificateNumber = (list: any[]) => {
          return [...list].sort((a, b) => {
            const certA =
              a.certificate_number !== null && a.certificate_number !== undefined && String(a.certificate_number).trim() !== ""
                ? parseInt(String(a.certificate_number).replace(/\D/g, ""), 10) || 0
                : 999999;
            const certB =
              b.certificate_number !== null && b.certificate_number !== undefined && String(b.certificate_number).trim() !== ""
                ? parseInt(String(b.certificate_number).replace(/\D/g, ""), 10) || 0
                : 999999;
            if (certA !== certB) return certA - certB;
            const regA = a.registration_no || a.index_no || "";
            const regB = b.registration_no || b.index_no || "";
            return regA.localeCompare(regB);
          });
        };

        // Degree heading
        docChildren.push(
          makePara(degreeName.toUpperCase(), {
            bold: true,
            size: 12,
            underline: true,
            spaceBefore: 10,
            spaceAfter: 6,
          }),
        );

        if (isBachelors(degreeName)) {
          // ── ATTENDING sections ──
          const classGroups: Record<string, any[]> = {
            "First Class": [],
            "Second Class (Upper Division)": [],
            "Second Class (Lower Division)": [],
            Pass: [],
          };
          for (const st of attending) {
            const cls = normaliseClass(st.class || st.degree_class);
            classGroups[cls]?.push(st);
          }

          for (const [cls, list] of Object.entries(classGroups)) {
            docChildren.push(
              makePara(cls.toUpperCase(), {
                bold: true,
                size: 11,
                spaceBefore: 6,
                spaceAfter: 3,
              }),
            );
            if (list.length === 0) {
              docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
            } else {
              const sortedList = sortByCertificateNumber(list);
              sortedList.forEach((st, i) => {
                const name = st.full_name || st.name_with_initials || "";
                const seatStr =
                  st.seat_number !== null && st.seat_number !== undefined
                    ? String(st.seat_number).padStart(3, "0")
                    : String(i + 1).padStart(3, "0");
                docChildren.push(
                  makeStudentRowTable(
                    seatStr,
                    name,
                    st.certificate_number,
                  ) as any,
                );
              });
            }
          }

          // ── IN ABSENTIA ──
          docChildren.push(
            makePara("IN ABSENTIA", {
              bold: true,
              size: 11,
              color: "555555",
              spaceBefore: 10,
              spaceAfter: 4,
            }),
          );

          const absentiaGroups: Record<string, any[]> = {
            "First Class": [],
            "Second Class (Upper Division)": [],
            "Second Class (Lower Division)": [],
            Pass: [],
          };
          for (const st of inAbsentia) {
            const cls = normaliseClass(st.class || st.degree_class);
            absentiaGroups[cls]?.push(st);
          }

          for (const [cls, list] of Object.entries(absentiaGroups)) {
            docChildren.push(
              makePara(cls.toUpperCase(), {
                bold: true,
                size: 11,
                spaceBefore: 4,
                spaceAfter: 2,
              }),
            );
            if (list.length === 0) {
              docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
            } else {
              const sortedList = sortByCertificateNumber(list);
              sortedList.forEach((st, i) => {
                const name = st.full_name || st.name_with_initials || "";
                const seatStr =
                  st.seat_number !== null && st.seat_number !== undefined
                    ? String(st.seat_number).padStart(3, "0")
                    : String(i + 1).padStart(3, "0");
                docChildren.push(
                  makeStudentRowTable(
                    seatStr,
                    name,
                    st.certificate_number,
                  ) as any,
                );
              });
            }
          }
        } else {
          // ── NON-BACHELOR: PASS ──
          docChildren.push(
            makePara("PASS", {
              bold: true,
              size: 11,
              spaceBefore: 4,
              spaceAfter: 2,
            }),
          );
          if (attending.length === 0) {
            docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
          } else {
            const sortedList = sortByCertificateNumber(attending);
            sortedList.forEach((st, i) => {
              const name = st.full_name || st.name_with_initials || "";
              const seatStr =
                st.seat_number !== null && st.seat_number !== undefined
                  ? String(st.seat_number).padStart(3, "0")
                  : String(i + 1).padStart(3, "0");
              docChildren.push(
                makeStudentRowTable(
                  seatStr,
                  name,
                  st.certificate_number,
                ) as any,
              );
            });
          }

          docChildren.push(
            makePara("IN ABSENTIA", {
              bold: true,
              size: 11,
              color: "555555",
              spaceBefore: 8,
              spaceAfter: 2,
            }),
          );
          docChildren.push(
            makePara("PASS", {
              bold: true,
              size: 11,
              spaceBefore: 2,
              spaceAfter: 2,
            }),
          );
          if (inAbsentia.length === 0) {
            docChildren.push(makePara("NIL", { size: 11, indent: 36 }));
          } else {
            const sortedList = sortByCertificateNumber(inAbsentia);
            sortedList.forEach((st, i) => {
              const name = st.full_name || st.name_with_initials || "";
              const seatStr =
                st.seat_number !== null && st.seat_number !== undefined
                  ? String(st.seat_number).padStart(3, "0")
                  : String(i + 1).padStart(3, "0");
              docChildren.push(
                makeStudentRowTable(
                  seatStr,
                  name,
                  st.certificate_number,
                ) as any,
              );
            });
          }
        }
      }
    }


    const doc = new Document({
      sections: [
        {
          properties: {},
          children: docChildren,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `Session_Details_List_${registryYear || activeConvocationYear}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    reader.readAsDataURL(blob);
  };

  const generateGraduationListExcel = () => {
    const allStudents = filteredRegistryStudents;
    if (allStudents.length === 0) return;

    // Build worksheet data
    const data = allStudents.map((st) => {
      const matchedSession = convocationSessions.find(
        (s) => Number(s.session_number) === Number(st.session_number),
      );

      const convocationDate = matchedSession?.session_date
        ? formatSessionDate(matchedSession.session_date)
        : st.graduation_date
          ? formatSessionDate(st.graduation_date)
          : "-";

      return {
        "Registration No": st.registration_no || "-",
        "Index No": st.index_no || "-",
        "NIC No": st.nic_no || "-",
        "Full Name": st.full_name || "-",
        "Name with Initials": st.name_with_initials || "-",
        Faculty: st.faculty || "-",
        "Degree Name": st.degree_name_en || "-",
        GPA: st.gpa ? Number(st.gpa).toFixed(2) : "-",
        Class: st.class || "-",
        "Effective Date": formatSlashDateStr(st.effective_date),
        "Contact No": st.contact_no || "-",
        Email: st.email || "-",
        Address: st.address || "-",
        "Attendance Status": st.attending_convocation
          ? "Attending"
          : "In Absentia",
        "Convocation Date": convocationDate,
        Session:
          st.session_number !== null ? `Session ${st.session_number}` : "-",
        "Seat No": st.seat_number !== null ? st.seat_number : "-",
        "Certificate No": st.certificate_number || "-",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Graduation Registry");

    // Auto-fit column widths
    const maxLens = Object.keys(data[0] || {}).reduce((acc: any, key) => {
      acc[key] = key.length;
      return acc;
    }, {});

    data.forEach((row: any) => {
      Object.keys(row).forEach((key) => {
        const valStr = String(row[key]);
        if (valStr.length > maxLens[key]) {
          maxLens[key] = valStr.length;
        }
      });
    });

    worksheet["!cols"] = Object.keys(maxLens).map((key) => ({
      wch: Math.min(Math.max(maxLens[key] + 3, 10), 50),
    }));

    const fileYear = registryYear || activeConvocationYear;
    XLSX.writeFile(workbook, `Graduation_List_${fileYear}.xlsx`);
  };

  const formatTimestampDDMMYYYY = (isoStr: string | Date) => {
    if (!isoStr) return '-';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `${day}/${month}/${year}, ${time}`;
  };

  const exportAuditLogsToExcel = () => {
    const logs = filteredAuditLogs;
    if (logs.length === 0) return;

    const data = logs.map((log) => {
      return {
        Timestamp: formatTimestampDDMMYYYY(log.timestamp),
        Actor: log.admin_id || "System",
        "Event Type": log.event_type || "GENERAL",
        Severity: log.severity || "INFO",
        "Action Recorded": log.action_taken || "-",
        "Target Candidate Name": log.student_id ? log.name_with_initials : "System Event",
        "Target Candidate Index": log.student_id ? log.index_no || "-" : "-",
        "Target Candidate Email": log.student_id ? log.email || "-" : "-",
        Metadata: log.metadata ? JSON.stringify(log.metadata) : "{}"
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "System Audit Logs");

    // Auto-fit column widths
    const maxLens = Object.keys(data[0] || {}).reduce((acc: any, key) => {
      acc[key] = key.length;
      return acc;
    }, {});

    data.forEach((row: any) => {
      Object.keys(row).forEach((key) => {
        const valStr = String(row[key]);
        if (valStr.length > maxLens[key]) {
          maxLens[key] = valStr.length;
        }
      });
    });

    worksheet["!cols"] = Object.keys(maxLens).map((key) => ({
      wch: Math.min(Math.max(maxLens[key] + 3, 10), 50),
    }));

    XLSX.writeFile(workbook, `System_Audit_Logs_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  // ─── DOCUMENT 2: Verification Letter PDF ────────────────────────────────
  const generateVerificationLetterPDF = async (
    student: any,
    inputs: typeof verLetterInputs,
  ): Promise<Blob> => {
    const response = await fetch("/api/admin/verification-letter", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ student, inputs }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || "Failed to generate verification letter",
      );
    }

    return response.blob();
  };

  useEffect(() => {
    if (activeConvocationYear && !registryYear) {
      setRegistryYear(activeConvocationYear);
    }
    if (activeConvocationYear && !statsYear) {
      setStatsYear(activeConvocationYear);
    }
  }, [activeConvocationYear]);

  const loadStatsStudents = async (force = false) => {
    if (!statsYear) return;
    setStatsLoading(true);
    try {
      const res = await fetch(
        `/api/admin/review?convocationYear=${statsYear}`,
        force ? { headers: { 'x-force-refetch': 'true' } } : undefined
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setStatsStudents(json.data);
      }
    } catch (err) {
      console.error("Failed to load statistics students:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  const loadStatsStaff = async (force = false) => {
    if (!statsYear) return;
    setStatsStaffLoading(true);
    try {
      const res = await fetch(
        `/api/admin/academic-staff/list?convocation_year=${statsYear}`,
        force ? { headers: { 'x-force-refetch': 'true' } } : undefined
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setStatsStaffList(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load statistics staff:", err);
    } finally {
      setStatsStaffLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "statistics" && statsYear) {
      loadStatsStudents();
      loadStatsStaff();
    }
  }, [activeTab, statsYear]);

  useEffect(() => {
    if (staffUser && activeTab === "registry") {
      loadRegistryStudents();
    }
  }, [
    activeTab,
    registryYear,
    registryFaculty,
    registryDegree,
    registrySession,
    registryAttendance,
    registryClass,
    staffUser,
  ]);

  useEffect(() => {
    if (staffUser && (activeTab === "ingest" || activeTab === "degrees")) {
      loadIngestStudents();
    }
  }, [activeTab, activeConvocationYear, staffUser]);

  useEffect(() => {
    if (staffUser && (activeTab === "dispatch" || activeTab === "seating")) {
      loadDispatcherStudents();
      loadEmailsSentCount();
    }
  }, [activeTab, activeConvocationYear, staffUser]);

  // Synchronize degrees loaded in state based on the current tab and year selection
  useEffect(() => {
    if (!staffUser) return;

    if (activeTab === "statistics") {
      if (statsYear) {
        loadDegrees(statsYear);
      }
    } else if (activeTab === "registry") {
      if (registryYear) {
        loadDegrees(registryYear);
      }
    } else {
      if (activeConvocationYear) {
        loadDegrees(activeConvocationYear);
      }
    }
  }, [activeTab, statsYear, registryYear, activeConvocationYear, staffUser]);

  const deferredDispatchSearchRegNo = React.useDeferredValue(dispatchSearchRegNo);
  const visibleDispatcherStudents = React.useMemo(() => {
    let list = dispatcherStudents;
    if (dispatchType === "confirmation") {
      list = list.filter(
        (s) =>
          s.verification_status === "Approved" &&
          s.email_sent === true &&
          Boolean(s.certificate_number) &&
          s.session_number !== null &&
          s.session_number !== undefined &&
          s.seat_number !== null &&
          s.seat_number !== undefined &&
          (String(s.attending_convocation) === "true" ||
            s.attending_convocation === "attending" ||
            s.attending_convocation === null ||
            s.attending_convocation === undefined ||
            s.attending_convocation === "") &&
          s.attending_convocation !== "postponed" &&
          !s.postponed_from_year,
      );
    } else if (dispatchType === "in_absentia") {
      list = list.filter(
        (s) =>
          s.verification_status === "Approved" &&
          s.email_sent === true &&
          Boolean(s.certificate_number) &&
          (s.attending_convocation === false ||
            s.attending_convocation === "false" ||
            s.attending_convocation === "in_absentia"),
      );
    }
    const q = deferredDispatchSearchRegNo.toLowerCase().trim();
    return list.filter((s) => {
      const matchFaculty =
        !dispatchFacultyFilter || s.faculty === dispatchFacultyFilter;
      const matchDegree =
        !dispatchDegreeFilter || s.degree_id === dispatchDegreeFilter;
      const matchSearch =
        !q ||
        (s.registration_no || "").toLowerCase().includes(q) ||
        (s.name_with_initials || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q);
      const isSent =
        dispatchType === "onboarding"
          ? s.email_sent
          : dispatchType === "emergency"
            ? false
            : s.confirmation_email_sent;
      const matchStatus =
        !dispatchStatusFilter ||
        (dispatchStatusFilter === "Sent" ? isSent : !isSent);
      const matchResponse =
        !dispatchResponseFilter ||
        (dispatchResponseFilter === "pending"
          ? !s.attendance_confirmed
          : Boolean(s.attendance_confirmed));
      return matchFaculty && matchDegree && matchSearch && matchStatus && matchResponse;
    });
  }, [
    dispatcherStudents,
    dispatchType,
    dispatchFacultyFilter,
    dispatchDegreeFilter,
    deferredDispatchSearchRegNo,
    dispatchStatusFilter,
    dispatchResponseFilter,
  ]);

  const pendingOnboardingCount = React.useMemo(() => {
    return dispatcherStudents.filter((s) => !s.email_sent).length;
  }, [dispatcherStudents]);

  const pendingConfirmationCount = React.useMemo(() => {
    return dispatcherStudents.filter(
      (s) =>
        s.verification_status === "Approved" &&
        s.email_sent === true &&
        Boolean(s.certificate_number) &&
        s.session_number !== null &&
        s.session_number !== undefined &&
        s.seat_number !== null &&
        s.seat_number !== undefined &&
        (String(s.attending_convocation) === "true" ||
          s.attending_convocation === "attending" ||
          s.attending_convocation === null ||
          s.attending_convocation === undefined ||
          s.attending_convocation === "") &&
        s.attending_convocation !== "postponed" &&
        !s.postponed_from_year &&
        !s.confirmation_email_sent
    ).length;
  }, [dispatcherStudents]);

  const pendingInAbsentiaCount = React.useMemo(() => {
    return dispatcherStudents.filter(
      (s) =>
        s.verification_status === "Approved" &&
        s.email_sent === true &&
        Boolean(s.certificate_number) &&
        (s.attending_convocation === false ||
          s.attending_convocation === "false" ||
          s.attending_convocation === "in_absentia") &&
        !s.confirmation_email_sent
    ).length;
  }, [dispatcherStudents]);



  useEffect(() => {
    setSelectedDispatcherStudents([]);
  }, [
    dispatchType,
    dispatchFacultyFilter,
    dispatchDegreeFilter,
    dispatchStatusFilter,
  ]);

  const filteredRegistryStudents = React.useMemo(() => {
    let validStudents = Array.isArray(registryStudents)
      ? registryStudents.filter((s) => {
          if (s.verification_status !== "Approved") return false;

          const isPostponed =
            s.attending_convocation === "postponed" ||
            Boolean(s.postponed_from_year);

          // Approved postponed student records are included in the registry
          if (isPostponed) return true;

          if (!s.email_sent) return false;
          if (!s.certificate_number) return false;

          const isInAbsentia =
            s.attending_convocation === false ||
            s.attending_convocation === "false" ||
            s.attending_convocation === "in_absentia";

          if (!isInAbsentia) {
            if (
              s.seat_number === null ||
              s.seat_number === undefined ||
              s.session_number === null ||
              s.session_number === undefined
            ) {
              return false;
            }
          }
          return true;
        })
      : [];

    validStudents.sort((a, b) => {
      const isPostponedA =
        a.attending_convocation === "postponed" || Boolean(a.postponed_from_year);
      const isPostponedB =
        b.attending_convocation === "postponed" || Boolean(b.postponed_from_year);

      // Display postponed records at the end of the graduation candidate registry
      if (isPostponedA && !isPostponedB) return 1;
      if (!isPostponedA && isPostponedB) return -1;

      if (!isPostponedA && !isPostponedB) {
        const certA = a.certificate_number ? String(a.certificate_number).trim() : "";
        const certB = b.certificate_number ? String(b.certificate_number).trim() : "";
        if (!certA && !certB) return 0;
        if (!certA) return 1;
        if (!certB) return -1;
        return certA.localeCompare(certB, undefined, { numeric: true, sensitivity: "base" });
      }

      const regA = a.registration_no || a.index_no || a.full_name || "";
      const regB = b.registration_no || b.index_no || b.full_name || "";
      return regA.localeCompare(regB, undefined, { numeric: true, sensitivity: "base" });
    });

    if (!registrySearch.trim()) return validStudents;
    const q = registrySearch.toLowerCase().trim();
    return validStudents.filter(
      (s) =>
        (s.full_name || "").toLowerCase().includes(q) ||
        (s.name_with_initials || "").toLowerCase().includes(q) ||
        (s.index_no || "").toLowerCase().includes(q) ||
        (s.registration_no || "").toLowerCase().includes(q) ||
        (s.nic_no || "").toLowerCase().includes(q) ||
        (s.certificate_number
          ? String(s.certificate_number).toLowerCase().includes(q)
          : false) ||
        ((s.attending_convocation === "postponed" || s.postponed_from_year) && "postponed".includes(q)),
    );
  }, [registryStudents, registrySearch]);

  useEffect(() => {
    if (isFirstTabRender.current) {
      isFirstTabRender.current = false;
      return;
    }

    if (
      adminOnlyTabs.has(activeTab)
    ) {
      setExpandedSections({ admin: true, convocation: false, student: false, staff: false });
    } else if (
      [
        "degrees",
        "timeline",
        "session_allocation",
        "cert_layout",
        "pass_layout",
        "statistics",
      ].includes(activeTab)
    ) {
      setExpandedSections({ admin: false, convocation: true, student: false, staff: false });
    } else if (
      [
        "ingest",
        "dispatch",
        "audit",
        "seating",
        "print",
        "student_passes",
        "registry",
      ].includes(activeTab)
    ) {
      setExpandedSections({ admin: false, convocation: false, student: true, staff: false });
    } else if (activeTab === "academic_staff") {
      setExpandedSections({ admin: false, convocation: false, student: false, staff: true });
    }
  }, [activeTab]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertPlaceholderTag = (tag: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const newValue = before + tag + after;
    setTemplateBody(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + tag.length;
    }, 50);
  };

  const getTemplatePreview = () => {
    let html = templateBody || "";
    const mockName = "Jane Doe";
    const mockRejection =
      "The uploaded payment slip is blurry and could not be verified by the admin panel.";
    const mockMagicLink =
      typeof window !== "undefined"
        ? `${window.location.origin}${sitePath("/student/")}`
        : "";
    const mockLoginLink =
      typeof window !== "undefined"
        ? `${window.location.origin}${sitePath("/student/")}`
        : "";

    html = html
      .replace(/\{\{student_name\}\}/g, mockName)
      .replace(/\{\{magic_link_url\}\}/g, mockMagicLink)
      .replace(/\{\{rejection_reason\}\}/g, mockRejection)
      .replace(/\{\{login_url\}\}/g, mockLoginLink);

    return html;
  };

  const handleIframeLoad = () => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;

    doc.body.contentEditable = "true";
    doc.body.setAttribute("spellcheck", "false");

    const style = doc.createElement("style");
    style.innerHTML = `
      body:focus { outline: none !important; }
      * { outline: none !important; }
    `;
    doc.head.appendChild(style);

    const handleInput = () => {
      let html = "";
      if (doc.doctype) {
        html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
      }
      html += doc.documentElement.outerHTML;
      setTemplateBody(html);
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");
      if (anchor) {
        e.preventDefault();
      }
    };

    doc.body.addEventListener("input", handleInput);
    doc.addEventListener("click", handleClick);
  };

  const execEditorCommand = (command: string, value: string = "") => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;
    iframe.contentWindow?.focus();
    doc.body.focus();
    doc.execCommand(command, false, value);
    let html = "";
    if (doc.doctype) {
      html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
    }
    html += doc.documentElement.outerHTML;
    setTemplateBody(html);
  };

  const execEditorLineHeight = (value: string) => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;
    iframe.contentWindow?.focus();
    doc.body.focus();

    const selection = iframe.contentWindow?.getSelection();
    if (selection && selection.rangeCount > 0) {
      let node: Node | null = selection.anchorNode;
      if (node && node.nodeType === Node.TEXT_NODE) {
        node = node.parentNode;
      }
      if (node && node instanceof HTMLElement) {
        const block = node.closest("p, div, td, li, span, h1, h2, h3, h4, h5, h6") || node;
        if (block instanceof HTMLElement) {
          block.style.lineHeight = value;
        }
      }
    } else {
      doc.body.style.lineHeight = value;
    }

    let html = "";
    if (doc.doctype) {
      html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
    }
    html += doc.documentElement.outerHTML;
    setTemplateBody(html);
  };

  const insertPlaceholderAtCursor = (placeholder: string) => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;
    iframe.contentWindow?.focus();
    doc.body.focus();

    const selection = iframe.contentWindow?.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const textNode = doc.createTextNode(placeholder);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.setEndAfter(textNode);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      doc.execCommand("insertText", false, placeholder);
    }

    let html = "";
    if (doc.doctype) {
      html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
    }
    html += doc.documentElement.outerHTML;
    setTemplateBody(html);
  };

  const handlePassIframeLoad = () => {
    const iframe = passIframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;

    doc.body.contentEditable = "true";
    doc.body.setAttribute("spellcheck", "false");

    const style = doc.createElement("style");
    style.innerHTML = `
      body:focus { outline: none !important; }
      * { outline: none !important; }
    `;
    doc.head.appendChild(style);

    const handleInput = () => {
      let html = "";
      if (doc.doctype) {
        html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
      }
      html += doc.documentElement.outerHTML;
      setPassTemplateBody(html);
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");
      if (anchor) {
        e.preventDefault();
      }
    };

    doc.body.addEventListener("input", handleInput);
    doc.addEventListener("click", handleClick);
  };

  const execPassEditorCommand = (command: string, value: string = "") => {
    const iframe = passIframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;
    iframe.contentWindow?.focus();
    doc.body.focus();
    doc.execCommand(command, false, value);
    let html = "";
    if (doc.doctype) {
      html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
    }
    html += doc.documentElement.outerHTML;
    setPassTemplateBody(html);
  };

  const execPassEditorLineHeight = (value: string) => {
    const iframe = passIframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;
    iframe.contentWindow?.focus();
    doc.body.focus();

    const selection = iframe.contentWindow?.getSelection();
    if (selection && selection.rangeCount > 0) {
      let node: Node | null = selection.anchorNode;
      if (node && node.nodeType === Node.TEXT_NODE) {
        node = node.parentNode;
      }
      if (node && node instanceof HTMLElement) {
        const block = node.closest("p, div, td, li, span, h1, h2, h3, h4, h5, h6") || node;
        if (block instanceof HTMLElement) {
          block.style.lineHeight = value;
        }
      }
    } else {
      doc.body.style.lineHeight = value;
    }

    let html = "";
    if (doc.doctype) {
      html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
    }
    html += doc.documentElement.outerHTML;
    setPassTemplateBody(html);
  };

  const insertPassPlaceholderAtCursor = (placeholder: string) => {
    const iframe = passIframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;
    iframe.contentWindow?.focus();
    doc.body.focus();

    const selection = iframe.contentWindow?.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const textNode = doc.createTextNode(placeholder);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.setEndAfter(textNode);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      doc.execCommand("insertText", false, placeholder);
    }

    let html = "";
    if (doc.doctype) {
      html += new XMLSerializer().serializeToString(doc.doctype) + "\n";
    }
    html += doc.documentElement.outerHTML;
    setPassTemplateBody(html);
  };

  const handleUpdatePassTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateKey: selectedPassTemplateKey,
          subject: passTemplateSubject,
          body: passTemplateBody,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Student Pass template updated successfully.");
        loadEmailTemplates();
      } else {
        triggerAlert(false, json.error || "Failed to update pass template.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  // Pagination handles record slicing directly for sub-100ms UI latency

  // Helper alerts trigger
  const triggerAlert = (success: boolean, msg: string) => {
    if (success) {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 5000);
    } else {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 5000);
    }
  };

  // Auto-calculate degree_no for selected faculty
  useEffect(() => {
    const facultyDegrees = degrees.filter((d) => d.faculty === degFaculty);
    const nextNo =
      facultyDegrees.length > 0
        ? Math.max(...facultyDegrees.map((d) => d.degree_no)) + 1
        : 1;
    setDegNo(String(nextNo));
  }, [degFaculty, degrees]);

  // Synchronize allocateFaculty option with dynamic FACULTIES list
  useEffect(() => {
    if (FACULTIES.length > 0) {
      const validChoices = [
        ...FACULTIES.map((f) => `${f} (Internal)`),
        "All External Degrees",
      ];
      if (!validChoices.includes(allocateFaculty)) {
        setAllocateFaculty(`${FACULTIES[0]} (Internal)`);
      }
    }
  }, [FACULTIES, allocateFaculty]);

  // Ingestion selected degree cascade
  useEffect(() => {
    setIngestDegreeId("");
  }, [ingestFaculty]);

  // Edit / Update degree handlers
  const handleEditClick = (deg: any) => {
    setEditingDegree(deg);
    setEditEn(deg.name_en || "");
    setEditSi(deg.name_si || "");
    setEditTa(deg.name_ta || "");
    setEditType(deg.type || "Internal");
    setEditStartDate(deg.start_date || "");
    setEditDuration(deg.duration || "");
  };

  const handleUpdateDegree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDegree) return;
    setLoading(true);
    try {
      const res = await fetch("/api/degrees", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingDegree.id,
          name_en: editEn,
          name_si: editSi,
          name_ta: editTa,
          type: editType,
          start_date: editStartDate,
          duration: editDuration,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        triggerAlert(true, "Degree details updated successfully!");
        setEditingDegree(null);
        loadDegrees();
      } else {
        triggerAlert(false, json.error || "Failed to update degree.");
      }
    } catch {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleImportDegreesExcel = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: "binary" });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });

          if (data.length === 0) {
            triggerAlert(false, "The uploaded sheet is empty.");
            setLoading(false);
            return;
          }

          // Dynamic header detection in the top 5 rows
          let headerRowIdx = -1;
          let facultyIdx = 1;
          let degreeNoIdx = 2;
          let nameEnIdx = 3;
          let nameSiIdx = 4;
          let nameTaIdx = 5;
          let typeIdx = 6;
          let startDateIdx = -1;
          let durationIdx = -1;

          for (let rIdx = 0; rIdx < Math.min(data.length, 5); rIdx++) {
            const row = data[rIdx];
            if (row && Array.isArray(row)) {
              let matches = 0;
              row.forEach((cell) => {
                if (cell !== undefined && cell !== null) {
                  const val = String(cell).toLowerCase().trim();
                  if (
                    val === "faculty" ||
                    val.includes("f.no") ||
                    val.includes("degree title") ||
                    val.includes("degree type") ||
                    val.includes("sinhala") ||
                    val.includes("tamil") ||
                    val.includes("english")
                  ) {
                    matches++;
                  }
                }
              });
              if (matches >= 2) {
                headerRowIdx = rIdx;
                row.forEach((cell, cIdx) => {
                  if (cell !== undefined && cell !== null) {
                    const val = String(cell).toLowerCase().trim();
                    if (val === "faculty") {
                      facultyIdx = cIdx;
                    } else if (
                      val.includes("f.no") ||
                      val.includes("f. no") ||
                      val.includes("degree no") ||
                      val.includes("degree number") ||
                      val === "fno"
                    ) {
                      degreeNoIdx = cIdx;
                    } else if (
                      val.includes("english") ||
                      val.includes("en") ||
                      val.includes("title in english")
                    ) {
                      nameEnIdx = cIdx;
                    } else if (
                      val.includes("sinhala") ||
                      val.includes("si") ||
                      val.includes("title in sinhala")
                    ) {
                      nameSiIdx = cIdx;
                    } else if (
                      val.includes("tamil") ||
                      val.includes("ta") ||
                      val.includes("title in tamil")
                    ) {
                      nameTaIdx = cIdx;
                    } else if (val.includes("type")) {
                      typeIdx = cIdx;
                    } else if (
                      val.includes("start date") ||
                      val.includes("start_date") ||
                      val.includes("starting date") ||
                      val.includes("offering date") ||
                      val === "start"
                    ) {
                      startDateIdx = cIdx;
                    } else if (
                      val.includes("duration") ||
                      val.includes("years") ||
                      val.includes("period")
                    ) {
                      durationIdx = cIdx;
                    }
                  }
                });
                break;
              }
            }
          }

          const startIdx = headerRowIdx !== -1 ? headerRowIdx + 1 : 1;

          const parsedRows = [];
          for (let i = startIdx; i < data.length; i++) {
            const row = data[i];
            if (!row || row.length === 0) continue;

            const cellFaculty = row[facultyIdx];
            const cellDegreeNo = row[degreeNoIdx];
            const cellNameEn = row[nameEnIdx];
            const cellNameSi = row[nameSiIdx];
            const cellNameTa = row[nameTaIdx];
            const cellType = row[typeIdx];
            const cellStartDate = startDateIdx !== -1 ? row[startDateIdx] : undefined;
            const cellDuration = durationIdx !== -1 ? row[durationIdx] : undefined;

            const faculty =
              cellFaculty !== undefined && cellFaculty !== null
                ? String(cellFaculty).trim()
                : "";
            const degreeNoStr =
              cellDegreeNo !== undefined && cellDegreeNo !== null
                ? String(cellDegreeNo).trim()
                : "";
            const nameEn =
              cellNameEn !== undefined && cellNameEn !== null
                ? String(cellNameEn).trim()
                : "";
            const nameSi =
              cellNameSi !== undefined && cellNameSi !== null
                ? String(cellNameSi).trim()
                : "";
            const nameTa =
              cellNameTa !== undefined && cellNameTa !== null
                ? String(cellNameTa).trim()
                : "";
            const typeRaw =
              cellType !== undefined && cellType !== null
                ? String(cellType).trim()
                : "";
            const startDate =
              cellStartDate !== undefined && cellStartDate !== null
                ? parseExcelDate(cellStartDate) || String(cellStartDate).trim()
                : "";
            const duration =
              cellDuration !== undefined && cellDuration !== null
                ? String(cellDuration).trim()
                : "";

            // Skip completely empty rows
            if (
              !faculty &&
              !degreeNoStr &&
              !nameEn &&
              !nameSi &&
              !nameTa &&
              !typeRaw
            ) {
              continue;
            }

            let type = typeRaw;
            if (typeRaw.toLowerCase() === "internal") {
              type = "Internal";
            } else if (typeRaw.toLowerCase() === "external") {
              type = "External";
            }

            let matchedFaculty = faculty;
            if (faculty) {
              const found = FACULTIES.find(
                (f) => f.toLowerCase() === faculty.toLowerCase(),
              );
              if (found) {
                matchedFaculty = found;
              }
            }

            const degreeNo =
              degreeNoStr && !isNaN(parseInt(degreeNoStr, 10))
                ? parseInt(degreeNoStr, 10)
                : undefined;

            parsedRows.push({
              faculty: matchedFaculty || undefined,
              degree_no: degreeNo,
              name_en: nameEn || undefined,
              name_si: nameSi || undefined,
              name_ta: nameTa || undefined,
              type: type || undefined,
              start_date: startDate || undefined,
              duration: duration || undefined,
            });
          }

          if (parsedRows.length === 0) {
            triggerAlert(false, "No valid degree records found in the sheet.");
            setLoading(false);
            return;
          }

          const res = await fetch("/api/degrees/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rows: parsedRows }),
          });

          const json = await res.json();
          if (res.ok && json.success) {
            setDegreeStagingResults(json.results);
            setIsDegreeBatchValid(json.isValidBatch);
            setShowDegreeStagingModal(true); // Open preview modal automatically
            triggerAlert(
              true,
              `Excel parsed. ${json.results.length} degrees loaded into validation staging grid.`,
            );
          } else {
            triggerAlert(false, json.error || "Failed parsing bulk upload.");
          }
        } catch (err: any) {
          triggerAlert(false, "Failed parsing excel: " + err.message);
        } finally {
          setLoading(false);
          e.target.value = "";
        }
      };
      reader.readAsBinaryString(file);
    } catch (err: any) {
      triggerAlert(false, "File read error: " + err.message);
      setLoading(false);
    }
  };

  const handleCommitDegreeImport = async () => {
    if (!isDegreeBatchValid || degreeStagingResults.length === 0) return;
    setLoading(true);
    try {
      const rowsToInsert = degreeStagingResults.map((r) => r.data);
      const res = await fetch("/api/degrees/import/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: rowsToInsert }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(
          true,
          `Successfully committed ${json.count} degree records to production database.`,
        );
        setDegreeStagingResults([]);
        setShowDegreeStagingModal(false);
        loadDegrees();
      } else {
        triggerAlert(false, json.error || "Failed to commit staging records.");
      }
    } catch {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearDegreeStaging = () => {
    setDegreeStagingResults([]);
    setIsDegreeBatchValid(false);
    setShowDegreeStagingModal(false);
    triggerAlert(true, "Degree staging data validation grid cleared.");
  };

  const renderDegreeStagingGrid = (isModal: boolean) => {
    if (degreeStagingResults.length === 0) return null;
    return (
      <div className="space-y-4 font-sans">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Degree Staging Data Validation Grid
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Cell highlights indicate validation issues. Double check spelling
              and faculty names.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isModal && (
              <Button
                variant="outline"
                onClick={() => setShowDegreeStagingModal(false)}
                className="border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-355 rounded-xl text-xs font-bold h-9 px-4"
              >
                Close Preview
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleClearDegreeStaging}
              disabled={loading}
              className="border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/10 text-red-650 dark:text-red-400 rounded-xl text-xs font-bold h-9 px-4 flex items-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              Clear Staging
            </Button>
            <Button
              onClick={handleCommitDegreeImport}
              disabled={loading || !isDegreeBatchValid}
              className={`font-bold h-9 text-xs rounded-xl px-4 flex items-center gap-1.5 transition ${isDegreeBatchValid
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow"
                : "bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800"
                }`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Commit Validated Registry
            </Button>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-x-auto overflow-y-auto max-h-[400px]">
          <Table className="text-[11px] whitespace-nowrap min-w-[900px]">
            <TableHeader className="bg-slate-100 dark:bg-slate-950/70 sticky top-0 z-10">
              <TableRow className="border-b border-slate-200 dark:border-slate-900">
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2 w-12">
                  Row
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Faculty
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  F.No
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  English Title
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Sinhala Title
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Tamil Title
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Type
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Start Date
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Duration
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Errors
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-200 dark:divide-slate-900">
              {degreeStagingResults.map((r, i) => (
                <TableRow
                  key={i}
                  className={`border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors ${!r.isValid ? "bg-red-500/5 dark:bg-red-950/15" : ""
                    }`}
                >
                  <TableCell className="px-3 py-2 text-slate-400 dark:text-slate-500 font-bold">
                    {r.rowNumber}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 font-bold ${r.errors.faculty ? "text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-800 dark:text-slate-200"}`}
                  >
                    {r.data.faculty}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.degree_no ? "text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-700 dark:text-slate-300"}`}
                  >
                    {r.data.degree_no}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.name_en ? "text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20 font-semibold" : "text-slate-700 dark:text-slate-300 font-semibold"}`}
                  >
                    {r.data.name_en}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.name_si ? "text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20 font-semibold" : "text-slate-800 dark:text-slate-300 font-semibold"}`}
                  >
                    {r.data.name_si}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.name_ta ? "text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20 font-semibold" : "text-slate-800 dark:text-slate-300 font-semibold"}`}
                  >
                    {r.data.name_ta}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.type ? "text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-750 dark:text-slate-300"}`}
                  >
                    {r.data.type}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-slate-700 dark:text-slate-300">
                    {r.data.start_date || "-"}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-slate-700 dark:text-slate-300">
                    {r.data.duration || "-"}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-red-650 dark:text-red-400 font-medium whitespace-normal break-words min-w-[200px]">
                    {Object.values(r.errors).join("; ")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStaffUser(json.user);
        setLoginUsername("");
        setLoginPassword("");
      } else {
        setLoginError(json.error || "Invalid username or password.");
      }
    } catch {
      setLoginError("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetEmail.trim())) {
      setResetError("Invalid email address format.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          username: resetUsername,
          email: resetEmail,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setResetSuccess(json.message);
        setResetStep(2);
      } else {
        setResetError(json.error || "Failed to request password reset.");
      }
    } catch {
      setResetError("Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    const passwordValidation = validatePasswordStrength(resetNewPassword);
    if (!passwordValidation.isValid) {
      setResetError(passwordValidation.error || "Weak password.");
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_and_reset",
          username: resetUsername,
          otpCode: resetOtp,
          newPassword: resetNewPassword,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setResetSuccess(json.message);
        setResetNewPassword("");
        setResetConfirmPassword("");
        setTimeout(() => {
          setShowResetPasswordModal(false);
        }, 3000);
      } else {
        setResetError(json.error || "Failed to reset password.");
      }
    } catch {
      setResetError("Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    showConfirm(
      "Log Out",
      "Are you sure you want to log out of the graduation administrative console?",
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/auth/logout", { method: "POST" });
          if (res.ok) {
            setStaffUser(null);
            setActiveTab("degrees");
            triggerAlert(true, "Logged out successfully.");
          } else {
            triggerAlert(false, "Logout failed.");
          }
        } catch {
          triggerAlert(false, "Network error during logout.");
        } finally {
          setLoading(false);
        }
      },
      "Log Out",
      "danger"
    );
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nameRegex = /^[\p{L}\s.'\-]+$/u;

    if (!emailRegex.test(newStaffEmail.trim())) {
      triggerAlert(false, "Invalid email address format.");
      return;
    }

    if (!nameRegex.test(newStaffName.trim())) {
      triggerAlert(false, "Name cannot contain numbers or special characters.");
      return;
    }

    const passwordValidation = validatePasswordStrength(newStaffPassword);
    if (!passwordValidation.isValid) {
      triggerAlert(false, passwordValidation.error || "Weak password.");
      return;
    }

    if (newStaffPassword !== newStaffConfirmPassword) {
      triggerAlert(false, "Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newStaffUsername,
          password: newStaffPassword,
          email: newStaffEmail,
          name: newStaffName,
          role: newStaffRole,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully created account for ${newStaffName}!`);
        setNewStaffUsername("");
        setNewStaffPassword("");
        setNewStaffConfirmPassword("");
        setNewStaffEmail("");
        setNewStaffName("");
        setNewStaffRole("Staff");
        loadStaff();
      } else {
        triggerAlert(false, json.error || "Failed to create staff account.");
      }
    } catch {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStaffStatus = async (
    id: number,
    username: string,
    currentStatus: string,
  ) => {
    if (username === staffUser?.username) return;
    const newStatus = currentStatus === "Disabled" ? "Active" : "Disabled";
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Staff account status updated to ${newStatus}.`);
        loadStaff();
      } else {
        triggerAlert(false, json.error || "Failed to update staff status.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStaff = async (id: number, username: string) => {
    if (username === staffUser?.username) return;
    showConfirm(
      "Delete Administrative Account",
      `Are you sure you want to permanently delete administrative account: ${username}?`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/admin/staff?id=${id}`, {
            method: "DELETE",
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, `Staff account '${username}' successfully deleted.`);
            loadStaff();
          } else {
            triggerAlert(false, json.error || "Failed to delete staff account.");
          }
        } catch (err: any) {
          triggerAlert(false, err.message);
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleDownloadBackup = async () => {
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to generate backup.");
      }
      const blob = await res.blob();
      const disposition = res.headers.get("content-disposition");
      let filename = "RUSL_Graduation_Backup.zip";
      if (disposition && disposition.includes("filename=")) {
        const match = disposition.match(/filename="(.+)"/);
        if (match && match[1]) filename = match[1];
      }
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      triggerAlert(true, "System backup generated and download initiated.");
    } catch (err: any) {
      triggerAlert(false, err.message || "Backup generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteRestore = async () => {
    if (!restoreFile) return;

    setShowConfirmModal(false);
    setConfirmText("");
    setRestoreLoading(true);
    setRestoreProgressStep(1); // Step 1: Rebuilding Database Tables

    const stepTimer = setTimeout(() => {
      setRestoreProgressStep(2); // Step 2: Synchronizing Media Storage Buckets
    }, 3500);

    try {
      const res = await fetch("/api/admin/restore", {
        method: "POST",
        body: restoreFile,
        headers: {
          "Content-Type": "application/zip",
        },
      });

      clearTimeout(stepTimer);

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to restore system.");
      }

      triggerAlert(true, "System successfully restored to backup state.");
      setRestoreFile(null);

      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      clearTimeout(stepTimer);
      triggerAlert(false, err.message || "Restoration failed.");
    } finally {
      setRestoreLoading(false);
      setRestoreProgressStep(0);
    }
  };

  const handleTransitionActiveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transitionYear.trim()) {
      triggerAlert(
        false,
        "Convocation year is required to transition active session.",
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/active-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          convocation_year: transitionYear,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(
          true,
          `Successfully transitioned active convocation session to ${transitionYear}`,
        );
        setTransitionYear("");
        loadTimeline();
        loadDegrees();
        loadConvocationSessions();
        loadSessionAllocations();
        loadConvocationYears();
        refreshAllStudentData();
      } else {
        triggerAlert(false, json.error || "Failed to transition session.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const cleanBody = unwrapPlaceholdersInHtml(templateBody);
      const res = await fetch("/api/admin/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateKey: selectedTemplateKey,
          subject: templateSubject,
          body: cleanBody,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Email template updated successfully.");
        loadEmailTemplates();
      } else {
        triggerAlert(false, json.error || "Failed to update email template.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Custom Handlers for Advanced Refinements ---

  const loadRegistryStatus = async () => {
    try {
      const res = await fetch("/api/admin/registry/status");
      const json = await res.json();
      if (res.ok && json.success) {
        setHasStudents(json.hasStudents);
      }
    } catch (err) {
      console.error("Failed to fetch registry status:", err);
    }
  };

  const loadEmailsSentCount = async () => {
    try {
      const res = await fetch("/api/admin/emails-count");
      const json = await res.json();
      if (res.ok && json.success) {
        setEmailsSentCount(json.count);
      }
    } catch (err) {
      console.error("Failed to fetch emails sent count:", err);
    }
  };

  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacultyName.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/faculties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newFacultyName }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully added group: ${newFacultyName}`);
        setNewFacultyName("");
        loadFaculties();
        loadRegistryStatus();
      } else {
        triggerAlert(false, json.error || "Failed to add group.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRenameFaculty = async (id: string, name: string) => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/faculties", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully renamed group to: ${name}`);
        setRenamingFacultyId(null);
        loadFaculties();
        loadDegrees();
      } else {
        triggerAlert(false, json.error || "Failed to rename group.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFaculty = async (id: string, name: string) => {
    showConfirm(
      "Remove Group",
      `Are you sure you want to remove the group "${name}"?`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/admin/faculties?id=${id}`, {
            method: "DELETE",
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, `Successfully removed group: ${name}`);
            loadFaculties();
            loadRegistryStatus();
          } else {
            triggerAlert(false, json.error || "Failed to remove group.");
          }
        } catch (err: any) {
          triggerAlert(false, err.message);
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionNumber || !newSessionName.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/convocation-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionNumber: parseInt(newSessionNumber),
          sessionName: newSessionName,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully added session: ${newSessionName}`);
        setNewSessionNumber("");
        setNewSessionName("");
        loadConvocationSessions();
        loadRegistryStatus();
      } else {
        triggerAlert(false, json.error || "Failed to add session.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRenameSession = async (
    id: string,
    sessionNumber: number,
    sessionName: string,
    sessionDate?: string,
    sessionTime?: string,
  ) => {
    if (!sessionName.trim() || isNaN(sessionNumber)) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/convocation-sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, sessionNumber, sessionName, sessionDate, sessionTime }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully updated session details.`);
        setRenamingSessionId(null);
        loadConvocationSessions();
      } else {
        triggerAlert(false, json.error || "Failed to update session details.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (id: string, sessionNumber: number) => {
    showConfirm(
      "Delete Session",
      `Are you sure you want to delete Session ${sessionNumber}?`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/admin/convocation-sessions?id=${id}`, {
            method: "DELETE",
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, `Successfully deleted Session ${sessionNumber}`);
            loadConvocationSessions();
            loadRegistryStatus();
          } else {
            triggerAlert(false, json.error || "Failed to delete session.");
          }
        } catch (err: any) {
          triggerAlert(false, err.message);
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleAddManualStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    // Input Validations
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nicRegex = /^(?:\d{9}[Vv]|\d{12})$/;
    const nameRegex = /^[\p{L}\s.'\-]+$/u;
    const contactRegex = /^\d{9,10}$/;

    if (
      !manualStudent.registration_no ||
      !manualStudent.nic_no ||
      !manualStudent.email ||
      !manualStudent.name_with_initials ||
      !manualStudent.full_name ||
      !manualStudent.faculty ||
      !manualStudent.degree_id ||
      !manualStudent.address ||
      !manualStudent.contact_no ||
      !manualStudent.class
    ) {
      triggerAlert(false, "All fields except Index No and GPA are required.");
      return;
    }

    if (
      manualStudent.registration_no.trim() === "" ||
      manualStudent.registration_no.trim() === "-"
    ) {
      triggerAlert(false, "Registration number cannot be empty or '-'.");
      return;
    }

    if (!emailRegex.test(manualStudent.email.trim())) {
      triggerAlert(false, "Invalid email address format.");
      return;
    }

    if (!nicRegex.test(manualStudent.nic_no.trim())) {
      triggerAlert(
        false,
        "Invalid NIC format. Must be either 12 digits or 9 digits followed by V (case-insensitive).",
      );
      return;
    }

    if (!nameRegex.test(manualStudent.name_with_initials.trim())) {
      triggerAlert(
        false,
        "Name with Initials cannot contain numbers or special characters.",
      );
      return;
    }

    if (!nameRegex.test(manualStudent.full_name.trim())) {
      triggerAlert(
        false,
        "Full name cannot contain numbers or special characters.",
      );
      return;
    }

    if (!contactRegex.test(manualStudent.contact_no.trim())) {
      triggerAlert(false, "Contact number must be exactly 9 or 10 digits.");
      return;
    }

    if (manualStudent.gpa && manualStudent.gpa !== "-") {
      const parsedGpa = parseFloat(manualStudent.gpa);
      if (isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4.0) {
        triggerAlert(
          false,
          "GPA must be a number between 0.00 and 4.00, or '-'.",
        );
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/review/manual-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...manualStudent,
          convocation_year: activeConvocationYear,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Student added manually successfully.");
        setShowManualAddModal(false);
        setManualStudent({
          registration_no: "",
          index_no: "",
          nic_no: "",
          full_name: "",
          name_with_initials: "",
          email: "",
          contact_no: "",
          address: "",
          gpa: "",
          class: "",
          faculty: "",
          degree_id: "",
          effective_date: "",
        });
        refreshAllStudentData();
      } else {
        triggerAlert(false, json.error || "Failed to add student manually.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStudentDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    // Input Validations
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nicRegex = /^(?:\d{9}[Vv]|\d{12})$/;
    const nameRegex = /^[\p{L}\s.'\-]+$/u;
    const contactRegex = /^\d{9,10}$/;

    if (
      editingStudent.registration_no &&
      (editingStudent.registration_no.trim() === "" ||
        editingStudent.registration_no.trim() === "-")
    ) {
      triggerAlert(false, "Registration number cannot be empty or '-'.");
      return;
    }

    if (editingStudent.email && !emailRegex.test(editingStudent.email.trim())) {
      triggerAlert(false, "Invalid email address format.");
      return;
    }

    if (editingStudent.nic_no && !nicRegex.test(editingStudent.nic_no.trim())) {
      triggerAlert(
        false,
        "Invalid NIC format. Must be either 12 digits or 9 digits followed by V (case-insensitive).",
      );
      return;
    }

    if (
      editingStudent.name_with_initials &&
      !nameRegex.test(editingStudent.name_with_initials.trim())
    ) {
      triggerAlert(
        false,
        "Name with Initials cannot contain numbers or special characters.",
      );
      return;
    }

    if (
      editingStudent.full_name &&
      !nameRegex.test(editingStudent.full_name.trim())
    ) {
      triggerAlert(
        false,
        "Full name cannot contain numbers or special characters.",
      );
      return;
    }

    if (
      editingStudent.contact_no &&
      !contactRegex.test(editingStudent.contact_no.trim())
    ) {
      triggerAlert(false, "Contact number must be exactly 9 or 10 digits.");
      return;
    }

    if (editingStudent.address && editingStudent.address.trim() === "") {
      triggerAlert(false, "Address cannot be empty.");
      return;
    }

    if (editingStudent.gpa && editingStudent.gpa !== "-") {
      const parsedGpa = parseFloat(editingStudent.gpa);
      if (isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4.0) {
        triggerAlert(
          false,
          "GPA must be a number between 0.00 and 4.00, or '-'.",
        );
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/review", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingStudent.id,
          name_with_initials: editingStudent.name_with_initials,
          full_name: editingStudent.full_name,
          registration_no: editingStudent.registration_no,
          index_no: editingStudent.index_no,
          nic_no: editingStudent.nic_no,
          gpa: editingStudent.gpa,
          class: editingStudent.class,
          effective_date: editingStudent.effective_date,
          email: editingStudent.email,
          address: editingStudent.address,
          contact_no: editingStudent.contact_no,
          degree_id: editingStudent.degree_id,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Student details updated successfully.");
        setEditingStudent(null);
        refreshAllStudentData();
      } else {
        triggerAlert(false, json.error || "Failed to update student details.");
      }
    } catch (err: any) {
      triggerAlert(false, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSlipsZip = async () => {
    try {
      const query = new URLSearchParams();
      query.set("scope", bulkSlipScope);
      if (bulkSlipScope === "faculty") {
        query.set("faculty", bulkSlipFaculty);
      } else if (bulkSlipScope === "degree") {
        query.set("degreeId", bulkSlipDegreeId);
      }

      const res = await fetch(
        `/api/admin/audit/bulk-slips?${query.toString()}`,
      );
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to download ZIP file.");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `payment_slips_${bulkSlipScope}_${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      triggerAlert(true, "ZIP archive downloaded successfully.");
    } catch (err: any) {
      triggerAlert(false, err.message);
    }
  };

  const handleInsertPlaceholder = (placeholderValue: string) => {
    const textarea = document.getElementById("emergencyBody") as HTMLTextAreaElement;
    if (!textarea) {
      setEmergencyBody((prev) => prev + placeholderValue);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const newText = before + placeholderValue + after;
    setEmergencyBody(newText);

    // Reset cursor position after React state update
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + placeholderValue.length, start + placeholderValue.length);
    }, 0);
  };

  const handleDispatchEmails = async () => {
    if (selectedDispatcherStudents.length === 0) {
      triggerAlert(false, "No students selected for email dispatch.");
      return;
    }

    if (dispatchType === "emergency") {
      if (!emergencySubject.trim()) {
        triggerAlert(false, "Please specify a subject for the emergency announcement.");
        return;
      }
      if (!emergencyBody.trim()) {
        triggerAlert(false, "Please specify a message body for the emergency announcement.");
        return;
      }
    }

    const executeDispatch = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/dispatch-emails", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentIds: selectedDispatcherStudents,
            type: dispatchType,
            subject: dispatchType === "emergency" ? emergencySubject : undefined,
            body: dispatchType === "emergency" ? emergencyBody : undefined,
          }),
        });
        const json = await res.json();
        if (res.ok && json.success) {
          const msg =
            dispatchType === "confirmation"
              ? `Successfully sent seat confirmation emails to ${json.sentCount} candidates.`
              : dispatchType === "in_absentia"
                ? `Successfully sent in absentia confirmation emails to ${json.sentCount} candidates.`
                : dispatchType === "emergency"
                  ? `Successfully broadcasted emergency announcements to ${json.sentCount} candidates.`
                  : `Successfully sent magic link emails to ${json.sentCount} candidates.`;
          triggerAlert(true, msg);
          setSelectedDispatcherStudents([]);
          loadDispatcherStudents();
          loadEmailsSentCount();
        } else {
          triggerAlert(false, json.error || "Failed to dispatch emails.");
        }
      } catch (err: any) {
        triggerAlert(false, err.message);
      } finally {
        setLoading(false);
      }
    };

    const promptTemplateWarning = () => {
      if (dispatchType === "emergency") {
        showConfirm(
          "Confirm Emergency Broadcast",
          `You are about to broadcast this custom emergency announcement to ${selectedDispatcherStudents.length} candidate(s). Please verify that your subject and body contents are correct. Do you want to proceed?`,
          () => {
            executeDispatch();
          },
          "Broadcast Announcement",
          "danger"
        );
        return;
      }

      const emailTypeLabel =
        dispatchType === "onboarding"
          ? "Portal Access"
          : dispatchType === "confirmation"
            ? "Seat Confirmation"
            : "In Absentia Confirmation";

      showConfirm(
        "Check Email Template Reminder",
        `You are about to dispatch ${selectedDispatcherStudents.length} ${emailTypeLabel} email(s). Please verify that you have checked the email contents and made any necessary changes to the corresponding email template first. Do you want to proceed?`,
        () => {
          executeDispatch();
        },
        "Confirm Dispatch",
        "danger"
      );
    };

    if (dispatchType === "onboarding") {
      const unallocatedStudents = selectedDispatcherStudents
        .map((id) => dispatcherStudents.find((s) => s.id === id))
        .filter((s): s is Student => Boolean(s))
        .filter((s) => {
          const deg = degrees.find((d) => d.id === s.degree_id);
          return !deg || deg.session_number === null || deg.session_number === undefined;
        });

      if (unallocatedStudents.length > 0) {
        showConfirm(
          "Unallocated Sessions Warning",
          `You have selected ${unallocatedStudents.length} candidate(s) whose degrees have not been allocated to any convocation session. If you dispatch portal access emails now, they will receive TBD/unallocated session details in their emails. Are you sure you want to proceed?`,
          () => {
            promptTemplateWarning();
          },
          "Proceed Anyway",
          "primary"
        );
        return;
      }
    }

    promptTemplateWarning();
  };

  const handleDeleteDegree = async (id: string) => {
    showConfirm(
      "Delete Degree",
      "Are you sure you want to delete this degree? This action cannot be undone.",
      async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/degrees?id=${id}`, {
            method: "DELETE",
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, "Degree deleted successfully!");
            loadDegrees();
          } else {
            triggerAlert(false, json.error || "Failed to delete degree.");
          }
        } catch {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  // ----------------------------------------------------
  // ACTION HANDLERS
  // ----------------------------------------------------

  // 1. ADD DEGREE
  const handleAddDegree = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/degrees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: degCode,
          faculty: degFaculty,
          degree_no: degNo,
          name_en: degEn,
          name_si: degSi,
          name_ta: degTa,
          type: degType,
          start_date: degStartDate,
          duration: degDuration,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        triggerAlert(true, "Degree course added successfully!");
        setDegCode("");
        setDegNo("");
        setDegEn("");
        setDegSi("");
        setDegTa("");
        setDegStartDate("");
        setDegDuration("");
        loadDegrees();
      } else {
        triggerAlert(false, json.error || "Validation failed. Check entries.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  // 2. PARSE AND UPLOAD BULK STAGING DATA
  const parseExcelDate = (val: any) => {
    if (val === undefined || val === null) return "";
    if (val instanceof Date) {
      const year = val.getFullYear();
      const month = String(val.getMonth() + 1).padStart(2, "0");
      const day = String(val.getDate()).padStart(2, "0");
      return year + "-" + month + "-" + day;
    }
    if (typeof val === "number") {
      const date = new Date(Math.round((val - 25569) * 86400 * 1000));
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, "0");
      const day = String(date.getUTCDate()).padStart(2, "0");
      return year + "-" + month + "-" + day;
    }
    return String(val).trim();
  };

  const processStudentFile = (file: File) => {
    setIngestFile(file);
    if (!file) return;

    if (!ingestFaculty || !ingestDegreeId) {
      triggerAlert(false, "Please select both Target Faculty and Target Degree program first.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setIngestFile(null);
      return;
    }

    const selectedDegree = degrees.find((d) => d.id === ingestDegreeId);
    const selectedDegreeName = selectedDegree ? selectedDegree.name_en : "";

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];

        const data: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
        if (data.length === 0) {
          triggerAlert(false, "Uploaded Excel sheet is empty.");
          return;
        }

        const firstRow = data[0];
        const isHeader =
          firstRow &&
          firstRow.some((cell: any) => {
            if (typeof cell === "string") {
              const lower = cell.toLowerCase().trim();
              return [
                "no",
                "reg no",
                "index no",
                "index",
                "nic",
                "nic no",
                "full name",
                "name with initials",
                "name with initails",
                "gpa",
                "class",
                "degree",
                "email",
                "address",
                "contact no",
                "contactno.",
                "contactno",
              ].includes(lower);
            }
            return false;
          });

        const startIdx = isHeader ? 1 : 0;
        const mappedRows = [];

        for (let idx = startIdx; idx < data.length; idx++) {
          const r = data[idx];
          if (!r || r.length === 0) continue;

          if (
            r.every(
              (cell: any) => cell === undefined || cell === null || cell === "",
            )
          )
            continue;

          mappedRows.push({
            name_with_initials:
              r[1] !== undefined && r[1] !== null ? String(r[1]).trim() : "",
            full_name:
              r[2] !== undefined && r[2] !== null ? String(r[2]).trim() : "",
            registration_no:
              r[3] !== undefined && r[3] !== null ? String(r[3]).trim() : "",
            index_no:
              r[4] !== undefined && r[4] !== null ? String(r[4]).trim() : "",
            effective_date: parseExcelDate(r[5]),
            class:
              r[6] !== undefined && r[6] !== null ? String(r[6]).trim() : "",
            gpa:
              r[7] !== undefined && r[7] !== null && r[7] !== "" ? r[7] : null,
            nic_no:
              r[8] !== undefined && r[8] !== null ? String(r[8]).trim() : "",
            email:
              r[9] !== undefined && r[9] !== null ? String(r[9]).trim() : "",
            address:
              r[10] !== undefined && r[10] !== null ? String(r[10]).trim() : "",
            contact_no:
              r[11] !== undefined && r[11] !== null ? String(r[11]).trim() : "",
            degree_name: selectedDegreeName,
            faculty: ingestFaculty,
          });
        }

        const res = await fetch("/api/ingestion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rows: mappedRows, targetDegreeId: ingestDegreeId }),
        });

        const json = await res.json();
        if (res.ok) {
          setStagingResults(json.results);
          setIsValidBatch(json.isValidBatch);
          setShowStagingModal(true);
          triggerAlert(
            true,
            `Excel parsed. ${json.results.length} rows loaded into validation staging grid.`,
          );
        } else {
          triggerAlert(false, json.error || "Failed parsing bulk upload.");
        }
      } catch (err: any) {
        triggerAlert(false, err.message);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleIngestFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) processStudentFile(file);
  };

  const handleStudentDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!ingestFaculty || !ingestDegreeId) return;
    setIsDraggingStudentFile(true);
  };

  const handleStudentDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!ingestFaculty || !ingestDegreeId) return;
    setIsDraggingStudentFile(true);
  };

  const handleStudentDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingStudentFile(false);
  };

  const handleStudentDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingStudentFile(false);
    if (!ingestFaculty || !ingestDegreeId) {
      triggerAlert(false, "Please select both Target Faculty and Target Degree before uploading a file.");
      return;
    }
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.match(/\.(xlsx|xls|csv)$/i)) {
        processStudentFile(file);
      } else {
        triggerAlert(false, "Please upload a valid Excel or CSV file (.xlsx, .xls, .csv).");
      }
    }
  };

  const handleCommitIngest = async () => {
    if (!isValidBatch || stagingResults.length === 0) return;
    setLoading(true);
    try {
      const rowsToInsert = stagingResults.map((r) => ({
        ...r.data,
        degreeId: r.degreeId,
      }));

      const res = await fetch("/api/ingestion/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: rowsToInsert }),
      });

      const json = await res.json();
      if (res.ok) {
        triggerAlert(
          true,
          `Successfully committed ${json.count} student records to production database in ${json.durationMs}ms.`,
        );
        setStagingResults([]);
        setIngestFile(null);
        setIsValidBatch(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
        refreshAllStudentData();
      } else {
        triggerAlert(false, json.error || "Failed to commit staging records.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearStaging = () => {
    setStagingResults([]);
    setIngestFile(null);
    setIsValidBatch(false);
    setShowStagingModal(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    triggerAlert(true, "Staging data validation grid cleared.");
  };

  // 3. SET TIMELINE WINDOW
  const handleSaveTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/timeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          open_date: new Date(openDate).toISOString(),
          close_date: new Date(closeDate).toISOString(),
          is_manually_closed: isManuallyClosed,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        triggerAlert(true, "Timeline dates updated successfully.");
        setTimelineConfig(json.data);
      } else {
        triggerAlert(
          false,
          json.errors?.close_date?.[0] ||
          json.error ||
          "Invalid date window bounds.",
        );
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStaffTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/timeline/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          open_date: new Date(staffOpenDate).toISOString(),
          close_date: new Date(staffCloseDate).toISOString(),
          is_manually_closed: isStaffManuallyClosed,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        triggerAlert(true, "Staff timeline dates updated successfully.");
        setStaffTimelineConfig(json.data);
      } else {
        triggerAlert(
          false,
          json.errors?.close_date?.[0] ||
          json.error ||
          "Invalid date window bounds.",
        );
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  // 4. AUDIT REVIEWS: APPROVE / REJECT / REVOKE
  const handleApproveStudent = async () => {
    if (!selectedStudent) return;
    if (!selectedStudent.attendance_confirmed && staffUser?.role !== "Administrator") {
      triggerAlert(
        false,
        "Cannot approve student who has not filled and submitted their registration details.",
      );
      return;
    }

    const performApproval = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: selectedStudent.id,
            action: "approve",
            adminId: "ADMIN_EXAM_COORDINATOR",
          }),
        });

        const json = await res.json();
        if (res.ok) {
          triggerAlert(
            true,
            "Student profile approved and name corrections updated.",
          );
          loadStudents();
          loadAuditLogs();
          setSelectedStudent(null);
        } else {
          triggerAlert(false, json.error || "Approve action failed.");
        }
      } catch (err) {
        triggerAlert(false, "Network error.");
      } finally {
        setLoading(false);
      }
    };

    if (!selectedStudent.attendance_confirmed && staffUser?.role === "Administrator") {
      showConfirm(
        "Manual Approval Warning",
        "This candidate has not submitted their registration details yet. Are you sure you want to manually approve them? This will force-lock their registration details and mark them as approved.",
        performApproval,
        "Yes, Approve Manually",
        "primary"
      );
    } else {
      await performApproval();
    }
  };

  const handleRevokeStudent = async () => {
    if (!selectedStudent) return;
    showConfirm(
      "Revoke Student Approval",
      "Are you sure you want to revoke this student's approval? Their seating and certificate numbers will be cleared.",
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/review", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              studentId: selectedStudent.id,
              action: "revoke",
            }),
          });

          const json = await res.json();
          if (res.ok) {
            triggerAlert(
              true,
              "Student approval revoked successfully. Seating and certificate numbers cleared.",
            );
            loadStudents();
            loadAuditLogs();
            setSelectedStudent(null);
          } else {
            triggerAlert(false, json.error || "Revoke action failed.");
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleRejectStudent = async () => {
    if (!selectedStudent || !rejectReason) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudent.id,
          action: "reject",
          rejectReason,
          adminId: "ADMIN_EXAM_COORDINATOR",
        }),
      });

      const json = await res.json();
      if (res.ok) {
        triggerAlert(
          true,
          "Registration profile rejected and successfully unlocked for student correction.",
        );
        setShowRejectDialog(false);
        setRejectReason("");
        loadStudents();
        loadAuditLogs();
        setSelectedStudent(null);
        loadEmailsSentCount();
      } else {
        triggerAlert(false, json.error || "Reject action failed.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  // 5. SESSION & SEATING ALLOCATION HANDLERS
  const handleSaveSessionAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessAllocGroup || !sessAllocSession) {
      triggerAlert(false, "Please select both a group and a session.");
      return;
    }
    if (!sessAllocDegreeId) {
      triggerAlert(false, "Please select a degree.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/convocation-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "allocate",
          groupName: sessAllocGroup,
          degreeId: sessAllocDegreeId,
          sessionNumber: sessAllocSession,
          sessionDate: sessAllocDate,
          sessionTime: sessAllocTime,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully allocated session mapping.`);
        setSessAllocDegreeId("");
        loadConvocationSessions();
        loadSessionAllocations();
        loadStudents();
        loadDegrees();
      } else {
        triggerAlert(false, json.error || "Failed to allocate session.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearSessionAllocation = async (
    degreeId?: string,
    groupName?: string,
    name?: string,
  ) => {
    showConfirm(
      "Clear Session Allocation",
      `Are you sure you want to clear session allocation for ${name || "this allocation"}?`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/convocation-sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "clear_allocation",
              degreeId,
              groupName,
            }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, `Successfully cleared session allocation.`);
            loadConvocationSessions();
            loadSessionAllocations();
            loadStudents();
            loadDegrees();
          } else {
            triggerAlert(
              false,
              json.error || "Failed to clear session allocation.",
            );
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleClearAllAllocations = async () => {
    showConfirm(
      "Clear All Session Allocations",
      "Are you sure you want to clear ALL session allocations? This will remove all group-to-session mappings.",
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/convocation-sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "clear_all_allocations" }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, "All session allocations have been cleared.");
            loadConvocationSessions();
            loadSessionAllocations();
            loadStudents();
            loadDegrees();
          } else {
            triggerAlert(false, json.error || "Failed to clear all allocations.");
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const handleClearSession = async (sessionNumber: number) => {
    showConfirm(
      "Clear Session Allocations",
      `Are you sure you want to clear all degree allocations and reset details for Session ${sessionNumber}?`,
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/convocation-sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "clear_session",
              sessionNumber,
            }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(true, `Successfully cleared allocations for Session ${sessionNumber}.`);
            loadConvocationSessions();
            loadSessionAllocations();
            loadDispatcherStudents();
            loadDegrees();
          } else {
            triggerAlert(false, json.error || "Failed to clear session allocations.");
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const getDegreeDisplayWithShortFaculty = (deg: any) => {
    const name = deg.name_en || deg.name || "";
    const rawFaculty = deg.rawFaculty || deg.faculty || "";

    const shortNames: Record<string, string> = {
      "Faculty of Technology": "FOT",
      "Faculty of Applied Sciences": "FAS",
      "Faculty of Medicine and Allied Sciences": "FMAS",
      "Faculty of Social Sciences & Humanities": "SSH",
      "Faculty of Agriculture": "Agri",
      "Faculty of Management Studies": "FMS"
    };

    // Clean the faculty name
    let cleanFaculty = rawFaculty.replace(" (Internal)", "").replace(" (External)", "").trim();

    const matchKey = Object.keys(shortNames).find(
      (k) => k.toLowerCase() === cleanFaculty.toLowerCase()
    );

    const short = matchKey ? shortNames[matchKey] : null;
    return short ? `${name} (${short})` : name;
  };

  const handleDragStart = (e: React.DragEvent, sessionNumber: number, index: number) => {
    setDraggedItem({ sessionNumber, index });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleDrop = async (e: React.DragEvent, session: any, targetIndex: number) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.sessionNumber !== session.session_number) return;

    const sourceIndex = draggedItem.index;
    if (sourceIndex === targetIndex) return;

    const allocatedDegrees = [...(session.allocatedDegrees || [])];
    const [movedDegree] = allocatedDegrees.splice(sourceIndex, 1);
    allocatedDegrees.splice(targetIndex, 0, movedDegree);

    const newOrderIds = allocatedDegrees.map((d) => d.id);

    setLoading(true);
    try {
      const res = await fetch("/api/admin/convocation-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_degree_order",
          sessionNumber: session.session_number,
          degreeOrder: newOrderIds,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully updated degree order.`);
        loadConvocationSessions();
        loadSessionAllocations();
      } else {
        triggerAlert(false, json.error || "Failed to update degree order.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
      setDraggedItem(null);
    }
  };

  const handleMoveDegreeInSession = async (
    session: any,
    degree: any,
    direction: "up" | "down"
  ) => {
    const allocatedDegrees = [...(session.allocatedDegrees || [])];
    const index = allocatedDegrees.findIndex((d) => d.id === degree.id);
    if (index === -1) return;

    let targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= allocatedDegrees.length) return;

    const temp = allocatedDegrees[index];
    allocatedDegrees[index] = allocatedDegrees[targetIndex];
    allocatedDegrees[targetIndex] = temp;

    const newOrderIds = allocatedDegrees.map((d) => d.id);

    setLoading(true);
    try {
      const res = await fetch("/api/admin/convocation-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_degree_order",
          sessionNumber: session.session_number,
          degreeOrder: newOrderIds,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully reordered degrees.`);
        loadConvocationSessions();
        loadSessionAllocations();
      } else {
        triggerAlert(false, json.error || "Failed to update degree order.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const [draggedDegree, setDraggedDegree] = useState<any | null>(null);

  const handleDegreeDragStart = (e: React.DragEvent, degree: any) => {
    setDraggedDegree(degree);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDegreeDragEnd = () => {
    setDraggedDegree(null);
  };

  const handleDegreeDrop = async (e: React.DragEvent, targetDegree: any) => {
    e.preventDefault();
    if (!draggedDegree || draggedDegree.id === targetDegree.id) return;
    if (draggedDegree.faculty !== targetDegree.faculty) {
      triggerAlert(false, "Cannot reorder degrees across different faculties.");
      return;
    }

    const facultyDegrees = degrees.filter((d) => d.faculty === draggedDegree.faculty);
    const sourceIndex = facultyDegrees.findIndex((d) => d.id === draggedDegree.id);
    const targetIndex = facultyDegrees.findIndex((d) => d.id === targetDegree.id);
    if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) return;

    const updatedFacultyDegrees = [...facultyDegrees];
    const [moved] = updatedFacultyDegrees.splice(sourceIndex, 1);
    updatedFacultyDegrees.splice(targetIndex, 0, moved);

    const degreeIds = updatedFacultyDegrees.map((d) => d.id);

    setLoading(true);
    try {
      const res = await fetch("/api/degrees/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ degreeIds }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, "Degree order updated successfully.");
        loadDegrees();
      } else {
        triggerAlert(false, json.error || "Failed to update degree order.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
      setDraggedDegree(null);
    }
  };

  const handleMoveDegree = async (degree: any, direction: "up" | "down") => {
    setLoading(true);
    try {
      const res = await fetch("/api/degrees/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: degree.id, direction }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        triggerAlert(true, `Successfully moved degree ${direction}.`);
        loadDegrees();
      } else {
        triggerAlert(false, json.error || `Failed to move degree ${direction}.`);
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerSeatingAllocation = async (groupName: string, sessionNumber?: number) => {
    setLoading(true);
    try {
      const reqBody: any = {};
      if (sessionNumber !== undefined) {
        reqBody.sessionNumber = sessionNumber;
      } else {
        reqBody.group = groupName;
      }

      const res = await fetch("/api/admin/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        const allocSummary = json.data.allocations
          .map(
            (a: any) =>
              `Session ${a.sessionNumber} (${a.allocatedCount} candidates)`,
          )
          .join(", ");
        triggerAlert(
          true,
          `Successfully allocated seats for ${groupName}. Allocations: ${allocSummary}`,
        );
        loadSessionAllocations();
        loadStudents();
        loadDispatcherStudents();
      } else {
        triggerAlert(false, json.error || "Failed to allocate seats.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearSeatingAllocation = async (groupName: string, sessionNumber?: number) => {
    showConfirm(
      "Clear Seating Allocation",
      `Are you sure you want to clear seating allocation for ${groupName}?`,
      async () => {
        setLoading(true);
        try {
          const queryParam = sessionNumber !== undefined
            ? `sessionNumber=${sessionNumber}`
            : `group=${encodeURIComponent(groupName)}`;
          const res = await fetch(
            `/api/admin/sessions?${queryParam}`,
            {
              method: "DELETE",
            },
          );
          const json = await res.json();
          if (res.ok && json.success) {
            triggerAlert(
              true,
              json.message || `Cleared allocation for ${groupName}.`,
            );
            loadSessionAllocations();
            loadStudents();
            loadDispatcherStudents();
          } else {
            triggerAlert(false, json.error || "Failed to clear allocation.");
          }
        } catch (err) {
          triggerAlert(false, "Network error.");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const isSelectedDegreeGenerated = Boolean(
    printFaculty &&
      printDegreeId &&
      registryStudents.some(
        (s) =>
          s.degree_id === printDegreeId &&
          s.certificate_number !== null &&
          s.certificate_number !== undefined &&
          String(s.certificate_number).trim() !== "",
      ),
  );

  // 6. CERTIFICATE PRINT PIPELINE
  const handleTriggerPrint = async () => {
    if (!printFaculty || !printDegreeId) {
      triggerAlert(
        false,
        "Please select both Faculty and Degree before generating certificates.",
      );
      return;
    }
    if (isSelectedDegreeGenerated) {
      triggerAlert(
        false,
        "Certificates have already been generated for this subject. You must reset certificate numbering before re-generating certificates for this or previously generated subjects.",
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          faculty: printFaculty,
          degreeId: printDegreeId,
        }),
      });
      const json = await res.json();
      if (res.status === 202) {
        triggerAlert(
          true,
          "Duplex certificate compilation queue initiated in isolated background worker.",
        );
        loadPrintStatus();
      } else {
        triggerAlert(false, json.error || "Generation trigger failed.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetCertificateNumbering = () => {
    showConfirm(
      "Reset Certificate Numbering?",
      "Are you sure you want to reset all certificate numbers for the active convocation year? This will clear the generated certificate numbers for all students and allow starting again from the beginning.",
      async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/certificates", {
            method: "DELETE",
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || "Certificate numbers reset successfully.");
            if (typeof loadStudents === "function") loadStudents();
          } else {
            triggerAlert(false, json.error || "Failed to reset certificate numbering.");
          }
        } catch (err) {
          triggerAlert(false, "Network error resetting certificate numbering.");
        } finally {
          setLoading(false);
        }
      },
      "Reset Numbering",
      "danger"
    );
  };

  const handleRestartPrint = async () => {
    setPrintStatus({
      status: "idle",
      current: 0,
      total: 0,
      error: null,
      outputPath: null,
    });
    try {
      await fetch("/api/admin/certificates", { method: "PUT" });
    } catch (err) {
      console.error("Failed to reset cert task status:", err);
    }
  };

  const handleCancelPrint = async () => {
    try {
      await fetch("/api/admin/certificates", { method: "PUT" });
      setPrintStatus({
        status: "idle",
        current: 0,
        total: 0,
        error: null,
        outputPath: null,
      });
      triggerAlert(true, "Certificate generation process cancelled.");
      if (typeof loadStudents === "function") {
        loadStudents(true);
      }
    } catch (err) {
      console.error("Failed to cancel certificate generation:", err);
      triggerAlert(false, "Failed to cancel certificate generation.");
    }
  };

  const handleRestartPass = async () => {
    setPassStatus({
      status: "idle",
      current: 0,
      total: 0,
      error: null,
      outputPath: null,
    });
    try {
      await fetch("/api/admin/student-passes", { method: "PUT" });
    } catch (err) {
      console.error("Failed to reset pass task status:", err);
    }
  };

  const handleCancelPass = async () => {
    try {
      await fetch("/api/admin/student-passes", { method: "PUT" });
      setPassStatus({
        status: "idle",
        current: 0,
        total: 0,
        error: null,
        outputPath: null,
      });
      triggerAlert(true, "Student pass generation process cancelled.");
      if (typeof loadStudents === "function") {
        loadStudents(true);
      }
    } catch (err) {
      console.error("Failed to cancel pass generation:", err);
      triggerAlert(false, "Failed to cancel student pass generation.");
    }
  };


  const handleTriggerPass = async () => {
    if (!passFaculty || !passDegreeId) {
      triggerAlert(
        false,
        "Please select both Faculty and Degree before generating student passes.",
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/student-passes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          faculty: passFaculty,
          degreeId: passDegreeId,
        }),
      });
      const json = await res.json();
      if (res.status === 202) {
        // Optimistically transition to 'processing' immediately so the UI shows the
        // progress bar right away without flickering back to the idle layout while
        // waiting for the first status poll to complete.
        setPassStatus((prev: any) => ({
          ...prev,
          status: "processing",
          current: 0,
          total: prev.total || 0,
          error: null,
          outputPath: null,
        }));
        triggerAlert(
          true,
          "Duplex student pass compilation queue initiated in isolated background worker.",
        );
        // Immediately fetch real status to sync total count from the server
        loadPassStatus();
      } else {
        triggerAlert(false, json.error || "Generation trigger failed.");
      }
    } catch (err) {
      triggerAlert(false, "Network error.");
    } finally {
      setLoading(false);
    }
  };

  const renderStagingGrid = (isModal: boolean) => {
    if (stagingResults.length === 0) return null;
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Staging Data Validation Grid
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Cell highlights indicate structural or references mismatches.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isModal && (
              <Button
                variant="outline"
                onClick={() => setShowStagingModal(false)}
                className="border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-350 rounded-xl text-xs font-bold h-9 px-4"
              >
                Close Preview
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleClearStaging}
              disabled={loading}
              className="border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/10 text-red-650 dark:text-red-400 rounded-xl text-xs font-bold h-9 px-4 flex items-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              Clear Staging
            </Button>
            <Button
              onClick={handleCommitIngest}
              disabled={loading || !isValidBatch}
              className={`font-bold h-9 text-xs rounded-xl px-4 flex items-center gap-1.5 transition ${isValidBatch
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow"
                : "bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800"
                }`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Commit Validated Registry
            </Button>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-x-auto overflow-y-auto max-h-[400px]">
          <Table className="text-[11px] whitespace-nowrap min-w-[1300px]">
            <TableHeader className="bg-slate-100 dark:bg-slate-950/70 sticky top-0 z-10">
              <TableRow className="border-b border-slate-200 dark:border-slate-900">
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2 w-12">
                  Row
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Index No
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Reg No
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  NIC No
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Full Name
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Name with Initials
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Email Address
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Degree
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  GPA
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Class
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Effective Date
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Errors
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-200 dark:divide-slate-900">
              {stagingResults.map((r, i) => (
                <TableRow
                  key={i}
                  className={`border-b border-slate-200 dark:border-slate-900 hover:bg-slate-100/30 dark:hover:bg-slate-900/10 transition-colors ${!r.isValid ? "bg-red-500/5 dark:bg-red-950/15" : ""
                    }`}
                >
                  <TableCell className="px-3 py-2 text-slate-400 dark:text-slate-500 font-bold">
                    {r.rowNumber}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 font-bold ${r.errors.index_no ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-800 dark:text-slate-200"}`}
                  >
                    {r.data.index_no}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.registration_no ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-700 dark:text-slate-300"}`}
                  >
                    {r.data.registration_no}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.nic_no ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-700 dark:text-slate-300"}`}
                  >
                    {r.data.nic_no}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-slate-800 dark:text-slate-300 font-semibold">
                    {r.data.full_name}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-slate-800 dark:text-slate-300 font-semibold">
                    {r.data.name_with_initials}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.email ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-600 dark:text-slate-400"}`}
                  >
                    {r.data.email}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.degree_name ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-800 dark:text-slate-300"}`}
                  >
                    {r.data.degree_name}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-2 ${r.errors.gpa ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20" : "text-slate-700 dark:text-slate-300"}`}
                  >
                    {r.data.gpa}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-slate-700 dark:text-slate-300">
                    {r.data.class}
                  </TableCell>
                  <TableCell
                    className={
                      r.errors.effective_date
                        ? "text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20"
                        : "text-slate-700 dark:text-slate-300"
                    }
                  >
                    {r.data.effective_date}
                  </TableCell>
                  <TableCell className="px-3 py-2 text-red-650 dark:text-red-400 font-medium whitespace-normal break-words min-w-[250px]">
                    {Object.values(r.errors).join("; ")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  if (!staffUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col relative overflow-hidden transition-colors duration-200 font-sans">
        {/* Floating Toast Container for Login */}
        <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
          {loginError && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-500/20 dark:border-red-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full max-w-sm pointer-events-auto animate-in slide-in-from-top-4 duration-300">
              <div className="p-1.5 bg-red-500/10 text-red-655 dark:text-red-400 rounded-lg border border-red-500/20">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-0.5">
                <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">
                  Error
                </h4>
                <p className="text-xs font-semibold text-slate-655 dark:text-red-450 leading-snug">
                  {loginError}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginError(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Background Gradient Glows */}
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/5 dark:bg-blue-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-[120px] pointer-events-none" />

        {/* Top Navbar */}
        <header className="border-b border-slate-200 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
            <img
              src={sitePath("/templates/RUSL.png")}
              alt="Rajarata University Emblem"
              className="h-8 sm:h-9.5 w-auto object-contain shrink-0"
            />
            <div className="h-7 sm:h-8 w-px bg-slate-200 dark:bg-slate-800 shrink-0 mx-0.5 sm:mx-1" />
            <div className="min-w-0">
              <span className="text-xs sm:text-sm md:text-base font-black tracking-wider text-slate-900 dark:text-white block uppercase whitespace-nowrap truncate">
                Graduation Portal
              </span>
              <span className="text-[8px] sm:text-[10px] font-bold tracking-wider text-slate-500 dark:text-slate-400 block uppercase whitespace-nowrap truncate mt-0.5">
                Rajarata University of Sri Lanka
              </span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <ThemeToggle />
          </div>
        </header>

        {/* Login Form Container */}
        <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 max-w-7xl mx-auto w-full px-6 py-12">
          {/* Left column: Info section */}
          <div className="flex-1 space-y-6 lg:max-w-md">
            <div className="flex items-center">
              <img
                src={sitePath("/templates/RUSL.png")}
                alt="Rajarata University of Sri Lanka Logo"
                className="w-30 h-25 object-contain"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold border border-blue-500/20 dark:border-blue-500/25">
              Administrative Console
            </div>

            <div className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed space-y-4">
              <p>
                The Graduation portal is a centralized web-based administrative
                system designed to streamline and manage all processes related
                to student graduation and degree certificate verification. It
                provides a secure, accurate, and efficient platform for handling
                Graduation matters.
              </p>
              <p>
                The Graduation portal serves as a single point of control for
                monitoring student completion status and final degree clearance,
                thereby strengthening the integrity and efficiency of the
                university’s graduation process.
              </p>
            </div>
          </div>

          {/* Right column: Login Card */}
          <div className="w-full max-w-md">
            <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-3xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-blue-500 via-sky-500 to-blue-600" />
              <CardHeader className="space-y-1 pb-6">
                <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Staff Authenticator
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Enter credentials to access administrative systems.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="loginUsername"
                      className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Username
                    </Label>
                    <Input
                      id="loginUsername"
                      type="text"
                      placeholder="admin"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      required
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-sm h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label
                        htmlFor="loginPassword"
                        className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider"
                      >
                        Password
                      </Label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetUsername("");
                          setResetEmail("");
                          setResetOtp("");
                          setResetNewPassword("");
                          setResetConfirmPassword("");
                          setResetStep(1);
                          setResetError(null);
                          setResetSuccess(null);
                          setShowResetPasswordModal(true);
                        }}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 hover:underline focus:outline-none"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        id="loginPassword"
                        type={showLoginPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-sm h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-350 focus:outline-none flex items-center justify-center"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl mt-2 relative transition-colors shadow-lg shadow-blue-500/20"
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin mx-auto text-white" />
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>

        {showResetPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
              <button
                type="button"
                onClick={() => {
                  setShowResetPasswordModal(false);
                  setResetConfirmPassword("");
                  setResetNewPassword("");
                }}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="text-base font-bold text-slate-955 dark:text-white mb-2">
                Forgot Staff Password
              </h3>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Confirm your account credentials to receive a verification OTP
                code on your registered email address.
              </p>

              {resetError && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-semibold text-red-655 dark:text-red-400 leading-relaxed whitespace-pre-wrap">
                  {resetError}
                </div>
              )}

              {resetSuccess && (
                <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-xs font-semibold text-emerald-600 dark:text-emerald-450 leading-relaxed">
                  {resetSuccess}
                </div>
              )}

              {resetStep === 1 ? (
                <form onSubmit={handleRequestResetOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="resetUsername"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      Username
                    </Label>
                    <Input
                      id="resetUsername"
                      required
                      placeholder="e.g. admin"
                      value={resetUsername}
                      onChange={(e) => setResetUsername(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="resetEmail"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      Registered Email Address
                    </Label>
                    <Input
                      id="resetEmail"
                      required
                      type="email"
                      placeholder="e.g. admin@rjt.ac.lk"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg mt-2 shadow"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                    ) : (
                      "Request Verification Code"
                    )}
                  </Button>
                </form>
              ) : (
                <form
                  onSubmit={handleVerifyAndResetPassword}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="resetOtp"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      6-Digit OTP Code
                    </Label>
                    <Input
                      id="resetOtp"
                      required
                      placeholder="••••••"
                      maxLength={6}
                      value={resetOtp}
                      onChange={(e) => setResetOtp(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9 tracking-widest text-center font-bold font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="resetNewPassword"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      New Password
                    </Label>
                    <Input
                      id="resetNewPassword"
                      required
                      type="password"
                      placeholder="••••••••"
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                    />
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight">
                      Must be at least 6 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="resetConfirmPassword"
                      className="text-[10px] uppercase font-bold text-slate-555"
                    >
                      Confirm New Password
                    </Label>
                    <Input
                      id="resetConfirmPassword"
                      required
                      type="password"
                      placeholder="••••••••"
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                    />
                  </div>

                  <div className="flex gap-2.5 mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setResetStep(1)}
                      className="flex-1 text-slate-600 border-slate-200 h-9 text-xs rounded-lg"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg shadow"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                      ) : (
                        "Verify & Reset Password"
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="py-6 border-t border-slate-200 dark:border-slate-900 transition-colors duration-200">
          <DeveloperCredits isOpen={isDevCreditsOpen} onClose={() => setIsDevCreditsOpen(false)} />
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col font-sans transition-colors duration-200">
      {/* Floating Document Live Preview Overlay */}
      {previewUrl && (
        <div className="fixed top-24 right-24 z-[100] w-[400px] h-[400px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-4 flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-200 pointer-events-none">
          <div className="text-[10px] uppercase font-black tracking-wider text-slate-400 dark:text-slate-500 px-1">
            Document Live Preview
          </div>
          <div className="flex-1 w-full h-full rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/50 flex items-center justify-center">
            {previewUrl.startsWith("data:application/pdf;") || previewUrl.toLowerCase().endsWith(".pdf") ? (
              <iframe
                src={`${previewUrl}#toolbar=0&navpanes=0`}
                className="w-full h-full border-0"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </div>
      )}

      {/* Floating Toast Container */}
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        {successMsg && (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-emerald-500/20 dark:border-emerald-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full max-w-sm pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20">
              <Check className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">
                Success
              </h4>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug">
                {successMsg}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMsg(null)}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-500/20 dark:border-red-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full max-w-sm pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-red-500/10 text-red-655 dark:text-red-400 rounded-lg border border-red-500/20">
              <AlertCircle className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">
                Error
              </h4>
              <p className="text-xs font-semibold text-slate-655 dark:text-red-450 leading-snug whitespace-pre-wrap">
                {errorMsg}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Top Navbar */}
      <header className="border-b border-slate-200 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
          <img
            src={sitePath("/templates/RUSL.png")}
            alt="Rajarata University Emblem"
            className="h-8 sm:h-9.5 w-auto object-contain shrink-0"
          />
          <div className="h-7 sm:h-8 w-px bg-slate-200 dark:bg-slate-800 shrink-0 mx-0.5 sm:mx-1" />
          <div className="min-w-0">
            <span className="text-xs sm:text-sm md:text-base font-black tracking-wider text-slate-900 dark:text-white block uppercase whitespace-nowrap truncate">
              Graduation Portal
            </span>
            <span className="text-[8px] sm:text-[10px] font-bold tracking-wider text-slate-500 dark:text-slate-400 block uppercase whitespace-nowrap truncate mt-0.5">
              Rajarata University of Sri Lanka
            </span>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-xs cursor-pointer"
            aria-label="Open Quick Command Palette (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="uppercase">Search </span>
            <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-mono text-slate-400">CTRL K</kbd>
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Admin Tabbed Interface */}
      <div className="flex-1 w-full flex flex-col md:flex-row">
        {/* Left Side Sidebar Navigation */}
        <aside className="w-full md:w-72 flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 md:fixed md:top-[73px] md:left-0 md:h-[calc(100vh-73px)] md:overflow-y-auto custom-scrollbar gap-6 shrink-0 z-40 transition-colors">
          <div className="flex flex-col gap-4">
            {/* Top Dashboard Overview Link */}
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-extrabold text-xs transition-all cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
                  : "bg-slate-100/80 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200/80 dark:border-slate-800/80"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Portal Dashboard</span>
            </button>

            {staffUser?.role === "Administrator" && (
              /* Admin Controls Accordion */
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleSection("admin")}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-350 transition-colors cursor-pointer"
                >
                  <span>Admin Controls</span>
                  <svg
                    className={`h-4 w-4 transform transition-transform duration-200 ${expandedSections.admin ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.admin
                    ? "max-h-[500px] opacity-100"
                    : "max-h-0 opacity-0 pointer-events-none"
                    }`}
                >
                  <div className="flex flex-col gap-1.5 pt-1 pl-1">
                    {[
                      { id: "accounts", label: "Account Management" },
                      { id: "db_maintenance", label: "Database Management" },
                      { id: "audit_logs", label: "System Audit Logs" },
                      {
                        id: "email_templates",
                        label: "Email Configurations",
                      },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full text-left px-4 py-2 text-xs font-bold transition rounded-xl ${activeTab === tab.id
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/10"
                          : "bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-900"
                          }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Cohort Configuration Accordion */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection("convocation")}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-350 transition-colors cursor-pointer"
              >
                <span className="whitespace-nowrap">Cohort Configuration</span>
                <svg
                  className={`h-4 w-4 transform transition-transform duration-200 ${expandedSections.convocation ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.convocation
                  ? "max-h-[500px] opacity-100"
                  : "max-h-0 opacity-0 pointer-events-none"
                  }`}
              >
                <div className="flex flex-col gap-1.5 pt-1 pl-1">
                  {[
                    { id: "degrees", label: "Course Manager" },
                    { id: "timeline", label: "Timeline Control" },
                    { id: "session_allocation", label: "Session Allocation" },
                    { id: "cert_layout", label: "Certificate Layout Manager" },
                    { id: "pass_layout", label: "Student Pass Layout Editor" },
                    { id: "statistics", label: "Cohort Statistics" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full text-left px-4 py-2 text-xs font-bold transition rounded-xl ${activeTab === tab.id
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/10"
                        : "bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-900"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Student Management Accordion */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection("student")}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-350 transition-colors cursor-pointer"
              >
                <span>Student Management</span>
                <svg
                  className={`h-4 w-4 transform transition-transform duration-200 ${expandedSections.student ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.student
                  ? "max-h-[500px] opacity-100"
                  : "max-h-0 opacity-0 pointer-events-none"
                  }`}
              >
                <div className="flex flex-col gap-1.5 pt-1 pl-1">
                  {[
                    { id: "ingest", label: "Student Onboarding" },
                    { id: "dispatch", label: "Email Dispatcher" },
                    { id: "audit", label: "Split Audit Center" },
                    { id: "seating", label: "Seating Allocation" },
                    { id: "print", label: "Certificate Generation" },
                    { id: "student_passes", label: "Student Pass Generation" },
                    { id: "registry", label: "Student Registry" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full text-left px-4 py-2 text-xs font-bold transition rounded-xl ${activeTab === tab.id
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/10"
                        : "bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-900"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Staff Management Accordion */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection("staff")}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-350 transition-colors cursor-pointer"
              >
                <span>Staff Management</span>
                <svg
                  className={`h-4 w-4 transform transition-transform duration-200 ${expandedSections.staff ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.staff
                  ? "max-h-[500px] opacity-100"
                  : "max-h-0 opacity-0 pointer-events-none"
                  }`}
              >
                <div className="flex flex-col gap-1.5 pt-1 pl-1">
                  {[
                    { id: "import", label: "Staff Onboarding" },
                    { id: "dispatch", label: "Email Dispatcher" },
                    { id: "change_requests", label: "Staff Audit Center" },
                    { id: "seating", label: "Seating Allocation" },
                    { id: "directory", label: "Staff Registry" },
                  ].map((subTabItem) => {
                    const isSubActive =
                      activeTab === "academic_staff" && staffSubTab === subTabItem.id;
                    return (
                      <button
                        key={subTabItem.id}
                        onClick={() => {
                          setActiveTab("academic_staff");
                          setStaffSubTab(subTabItem.id as any);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs font-bold transition rounded-xl ${isSubActive
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/10"
                          : "bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-900"
                          }`}
                      >
                        {subTabItem.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-auto space-y-3">
            <div className="flex items-center gap-3 px-2">
              <div className="h-8 w-8 rounded-full bg-blue-600/10 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-500/20">
                {staffUser?.name
                  ? staffUser.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()
                  : "EC"}
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-none">
                  {staffUser?.name || "Exam Coordinator"}
                </div>
                <div className="text-[9px] text-slate-555 dark:text-slate-500 font-medium mt-1">
                  {staffUser?.role || "Exam Division Staff"}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-655 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 rounded-xl text-xs font-bold gap-2 h-9"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </aside>

        {/* Right Side Main Workspaces */}
        <main className="flex-1 min-w-0 md:ml-72 p-8 space-y-6 bg-slate-50/50 dark:bg-slate-950/20">
          {/* LANDING PAGE / DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <AdminTabDashboard
  activeConvocationYear={activeConvocationYear}
  activeTab={activeTab}
  dashboardStaffCount={dashboardStaffCount}
  dashboardStudentsCount={dashboardStudentsCount}
  degrees={degrees}
  isStaffRegOpen={isStaffRegOpen}
  isStudentRegOpen={isStudentRegOpen}
  registryStudents={registryStudents}
  setActiveTab={setActiveTab}
  setIsCommandPaletteOpen={setIsCommandPaletteOpen}
  setIsDevCreditsOpen={setIsDevCreditsOpen}
  setStaffSubTab={setStaffSubTab}
  staffList={staffList}
  staffUser={staffUser}
  statsStaffList={statsStaffList}
  students={students}
/>)}

          {/* ACADEMIC STAFF MANAGEMENT WORKSPACE */}
          {activeTab === "academic_staff" && (
            <AdminTabAcademicStaff
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  loadFaculties={loadFaculties}
  setStaffSubTab={setStaffSubTab}
  showConfirm={showConfirm}
  staffSubTab={staffSubTab}
  triggerAlert={triggerAlert}
/>)}

          {/* 1. COURSE MANAGER WORKSPACE */}
          {activeTab === "degrees" && (
            <AdminTabDegrees
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  degreeStagingResults={degreeStagingResults}
  degrees={degrees}
  draggedDegree={draggedDegree}
  filterRegFaculty={filterRegFaculty}
  filterRegType={filterRegType}
  filteredDegrees={filteredDegrees}
  handleDegreeDragEnd={handleDegreeDragEnd}
  handleDegreeDragStart={handleDegreeDragStart}
  handleDegreeDrop={handleDegreeDrop}
  handleDeleteDegree={handleDeleteDegree}
  handleDragOver={handleDragOver}
  handleEditClick={handleEditClick}
  handleImportDegreesExcel={handleImportDegreesExcel}
  handleMoveDegree={handleMoveDegree}
  isDegreeBatchValid={isDegreeBatchValid}
  loading={loading}
  searchDegreeQuery={searchDegreeQuery}
  setFilterRegFaculty={setFilterRegFaculty}
  setFilterRegType={setFilterRegType}
  setSearchDegreeQuery={setSearchDegreeQuery}
  setShowAddDegreeModal={setShowAddDegreeModal}
  setShowDegreeStagingModal={setShowDegreeStagingModal}
/>)}

          {/* 2. BULK DATA INGESTION WORKSPACE */}
          {activeTab === "ingest" && (
            <AdminTabIngest
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  degrees={degrees}
  fileInputRef={fileInputRef}
  filteredIngestStudents={filteredIngestStudents}
  formatSlashDateStr={formatSlashDateStr}
  handleBulkDeleteStudents={handleBulkDeleteStudents}
  handleDeleteStudent={handleDeleteStudent}
  handleIngestFileChange={handleIngestFileChange}
  handleStudentDragEnter={handleStudentDragEnter}
  handleStudentDragLeave={handleStudentDragLeave}
  handleStudentDragOver={handleStudentDragOver}
  handleStudentDrop={handleStudentDrop}
  ingestDegreeFilter={ingestDegreeFilter}
  ingestDegreeId={ingestDegreeId}
  ingestFaculty={ingestFaculty}
  ingestFacultyFilter={ingestFacultyFilter}
  ingestFile={ingestFile}
  ingestSearchIndex={ingestSearchIndex}
  isDraggingStudentFile={isDraggingStudentFile}
  loading={loading}
  renderStagingGrid={renderStagingGrid}
  selectedIngestStudents={selectedIngestStudents}
  setEditingStudent={setEditingStudent}
  setIngestDegreeFilter={setIngestDegreeFilter}
  setIngestDegreeId={setIngestDegreeId}
  setIngestFaculty={setIngestFaculty}
  setIngestFacultyFilter={setIngestFacultyFilter}
  setIngestSearchIndex={setIngestSearchIndex}
  setManualStudent={setManualStudent}
  setSelectedIngestStudents={setSelectedIngestStudents}
  setShowManualAddModal={setShowManualAddModal}
  setShowStagingModal={setShowStagingModal}
  setVisibleIngestCount={setVisibleIngestCount}
  stagingResults={stagingResults}
  visibleIngestCount={visibleIngestCount}
/>)}

          {/* EMAIL DISPATCHER WORKSPACE */}
          {activeTab === "dispatch" && (
            <AdminTabDispatch
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  degrees={degrees}
  dispatchDegreeFilter={dispatchDegreeFilter}
  dispatchFacultyFilter={dispatchFacultyFilter}
  dispatchResponseFilter={dispatchResponseFilter}
  dispatchSearchRegNo={dispatchSearchRegNo}
  dispatchStatusFilter={dispatchStatusFilter}
  dispatchType={dispatchType}
  emailsSentCount={emailsSentCount}
  emergencyBody={emergencyBody}
  emergencySubject={emergencySubject}
  handleDispatchEmails={handleDispatchEmails}
  handleInsertPlaceholder={handleInsertPlaceholder}
  loadDispatcherStudents={loadDispatcherStudents}
  loading={loading}
  pendingConfirmationCount={pendingConfirmationCount}
  pendingInAbsentiaCount={pendingInAbsentiaCount}
  pendingOnboardingCount={pendingOnboardingCount}
  selectedDispatcherStudents={selectedDispatcherStudents}
  setDispatchDegreeFilter={setDispatchDegreeFilter}
  setDispatchFacultyFilter={setDispatchFacultyFilter}
  setDispatchResponseFilter={setDispatchResponseFilter}
  setDispatchSearchRegNo={setDispatchSearchRegNo}
  setDispatchStatusFilter={setDispatchStatusFilter}
  setDispatchType={setDispatchType}
  setEmergencyBody={setEmergencyBody}
  setEmergencySubject={setEmergencySubject}
  setSelectedDispatcherStudents={setSelectedDispatcherStudents}
  setVisibleDispatcherCount={setVisibleDispatcherCount}
  triggerAlert={triggerAlert}
  visibleDispatcherCount={visibleDispatcherCount}
  visibleDispatcherStudents={visibleDispatcherStudents}
/>)}

          {/* EMAIL CONFIGURATIONS WORKSPACE */}
          {activeTab === "email_templates" &&
            staffUser?.role === "Administrator" && (
              <AdminTabEmailTemplates
  activeTab={activeTab}
  emailConfigTarget={emailConfigTarget}
  execEditorCommand={execEditorCommand}
  handleIframeLoad={handleIframeLoad}
  handleUpdateTemplate={handleUpdateTemplate}
  iframeRef={iframeRef}
  initialTemplateBody={initialTemplateBody}
  insertPlaceholderAtCursor={insertPlaceholderAtCursor}
  loading={loading}
  selectedTemplateKey={selectedTemplateKey}
  setEmailConfigTarget={setEmailConfigTarget}
  setSelectedTemplateKey={setSelectedTemplateKey}
  setTemplateSubject={setTemplateSubject}
  staffUser={staffUser}
  templateSubject={templateSubject}
/>)}

          {/* 3. TIMELINE & WINDOW CONTROL WORKSPACE */}
          {activeTab === "timeline" && (
            <AdminTabTimeline
  activeConvocationYear={activeConvocationYear}
  activeTab={activeTab}
  closeDate={closeDate}
  handleSaveStaffTimeline={handleSaveStaffTimeline}
  handleSaveTimeline={handleSaveTimeline}
  handleTransitionActiveSession={handleTransitionActiveSession}
  isManuallyClosed={isManuallyClosed}
  isStaffManuallyClosed={isStaffManuallyClosed}
  loading={loading}
  openDate={openDate}
  setCloseDate={setCloseDate}
  setIsManuallyClosed={setIsManuallyClosed}
  setIsStaffManuallyClosed={setIsStaffManuallyClosed}
  setLoading={setLoading}
  setOpenDate={setOpenDate}
  setStaffCloseDate={setStaffCloseDate}
  setStaffOpenDate={setStaffOpenDate}
  setStaffTimelineConfig={setStaffTimelineConfig}
  setTimelineConfig={setTimelineConfig}
  setTransitionYear={setTransitionYear}
  staffCloseDate={staffCloseDate}
  staffOpenDate={staffOpenDate}
  staffTimelineConfig={staffTimelineConfig}
  timelineConfig={timelineConfig}
  transitionYear={transitionYear}
  triggerAlert={triggerAlert}
  yearOptions={yearOptions}
/>)}

          {/* 4. SPLIT AUDIT CENTER WORKSPACE */}
          {activeTab === "audit" && (
            <AdminTabAudit
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  auditApprovedCount={auditApprovedCount}
  auditSearch={auditSearch}
  auditSubmittedCount={auditSubmittedCount}
  bulkSlipDegreeId={bulkSlipDegreeId}
  bulkSlipFaculty={bulkSlipFaculty}
  bulkSlipScope={bulkSlipScope}
  degrees={degrees}
  filterAttending={filterAttending}
  filterDegreeId={filterDegreeId}
  filterFaculty={filterFaculty}
  filterResponseStatus={filterResponseStatus}
  filterStatus={filterStatus}
  filteredAuditStudents={filteredAuditStudents}
  handleApproveStudent={handleApproveStudent}
  handleDownloadSlipsZip={handleDownloadSlipsZip}
  handleOverrideAttendance={handleOverrideAttendance}
  handleRejectStudent={handleRejectStudent}
  handleRevokeStudent={handleRevokeStudent}
  handleSaveSpelling={handleSaveSpelling}
  isAuditSpinning={isAuditSpinning}
  isEditingSpelling={isEditingSpelling}
  loadStudents={loadStudents}
  loading={loading}
  rejectReason={rejectReason}
  selectedStudent={selectedStudent}
  setAuditSearch={setAuditSearch}
  setBulkSlipDegreeId={setBulkSlipDegreeId}
  setBulkSlipFaculty={setBulkSlipFaculty}
  setBulkSlipScope={setBulkSlipScope}
  setFilterAttending={setFilterAttending}
  setFilterDegreeId={setFilterDegreeId}
  setFilterFaculty={setFilterFaculty}
  setFilterResponseStatus={setFilterResponseStatus}
  setFilterStatus={setFilterStatus}
  setIsAuditSpinning={setIsAuditSpinning}
  setIsEditingSpelling={setIsEditingSpelling}
  setPreviewUrl={setPreviewUrl}
  setRejectReason={setRejectReason}
  setSelectedStudent={setSelectedStudent}
  setShowRejectDialog={setShowRejectDialog}
  setSpellingInputValue={setSpellingInputValue}
  setVisibleCount={setVisibleCount}
  showConfirm={showConfirm}
  showRejectDialog={showRejectDialog}
  spellingInputValue={spellingInputValue}
  staffUser={staffUser}
  visibleCount={visibleCount}
/>)}

          {/* SESSION ALLOCATION WORKSPACE */}
          {activeTab === "session_allocation" && (
            <AdminTabSessionAllocation
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  convocationSessions={convocationSessions}
  degrees={degrees}
  draggedItem={draggedItem}
  formatSessionDate={formatSessionDate}
  formatSessionTime={formatSessionTime}
  getDegreeDisplayWithShortFaculty={getDegreeDisplayWithShortFaculty}
  handleClearAllAllocations={handleClearAllAllocations}
  handleClearSession={handleClearSession}
  handleClearSessionAllocation={handleClearSessionAllocation}
  handleDragEnd={handleDragEnd}
  handleDragOver={handleDragOver}
  handleDragStart={handleDragStart}
  handleDrop={handleDrop}
  handleMoveDegreeInSession={handleMoveDegreeInSession}
  handleSaveSessionAllocation={handleSaveSessionAllocation}
  handleSelectSession={handleSelectSession}
  hasStudents={hasStudents}
  loading={loading}
  sessAllocDate={sessAllocDate}
  sessAllocDegreeId={sessAllocDegreeId}
  sessAllocGroup={sessAllocGroup}
  sessAllocSession={sessAllocSession}
  sessAllocTime={sessAllocTime}
  setSessAllocDate={setSessAllocDate}
  setSessAllocDegreeId={setSessAllocDegreeId}
  setSessAllocGroup={setSessAllocGroup}
  setSessAllocTime={setSessAllocTime}
  setShowEditGroupsModal={setShowEditGroupsModal}
  setShowEditSessionsModal={setShowEditSessionsModal}
/>)}

          {/* SEATING ALLOCATION WORKSPACE */}
          {activeTab === "seating" && (
            <AdminTabSeating
  activeTab={activeTab}
  dispatcherStudents={dispatcherStudents}
  formatSessionDate={formatSessionDate}
  formatSessionTime={formatSessionTime}
  getDegreeDisplayWithShortFaculty={getDegreeDisplayWithShortFaculty}
  handleClearSeatingAllocation={handleClearSeatingAllocation}
  handleTriggerSeatingAllocation={handleTriggerSeatingAllocation}
  loading={loading}
  sessionAllocations={sessionAllocations}
  setActiveTab={setActiveTab}
  setDispatchFacultyFilter={setDispatchFacultyFilter}
  setDispatchType={setDispatchType}
/>)}

          {/* CERTIFICATE LAYOUT MANAGER WORKSPACE */}
          {activeTab === "cert_layout" && (
            <AdminTabCertLayout
  activeConvocationYear={activeConvocationYear}
  activeTab={activeTab}
  approvedStudentsLoading={approvedStudentsLoading}
  certConfigTab={certConfigTab}
  degrees={degrees}
  facultiesList={facultiesList}
  filteredMockStudents={filteredMockStudents}
  handleDownloadMockCertificate={handleDownloadMockCertificate}
  handleSaveLayoutConfig={handleSaveLayoutConfig}
  layoutConfig={layoutConfig}
  layoutLoading={layoutLoading}
  loading={loading}
  mockDegreeFilter={mockDegreeFilter}
  mockFacultyFilter={mockFacultyFilter}
  mockGraduationDate={mockGraduationDate}
  mockPreviewDownloading={mockPreviewDownloading}
  mockSearchQuery={mockSearchQuery}
  mockStudentName={mockStudentName}
  selectedMockDegreeCode={selectedMockDegreeCode}
  setCertConfigTab={setCertConfigTab}
  setMockDegreeFilter={setMockDegreeFilter}
  setMockFacultyFilter={setMockFacultyFilter}
  setMockGraduationDate={setMockGraduationDate}
  setMockSearchQuery={setMockSearchQuery}
  setMockStudentName={setMockStudentName}
  setSelectedMockDegreeCode={setSelectedMockDegreeCode}
  showCertLayoutEditor={showCertLayoutEditor}
  updateLayoutField={updateLayoutField}
/>)}

          {/* 6. CERTIFICATE PRINT WORKSPACE */}
          {activeTab === "print" && (
            <AdminTabPrint
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  degrees={degrees}
  handleCancelPrint={handleCancelPrint}
  handleResetCertificateNumbering={handleResetCertificateNumbering}
  handleRestartPrint={handleRestartPrint}
  handleTriggerPrint={handleTriggerPrint}
  isSelectedDegreeGenerated={isSelectedDegreeGenerated}
  loading={loading}
  printDegreeId={printDegreeId}
  printFaculty={printFaculty}
  printStatus={printStatus}
  setPrintDegreeId={setPrintDegreeId}
  setPrintFaculty={setPrintFaculty}
  staffUser={staffUser}
/>)}

          {/* STUDENT PASS LAYOUT EDITOR WORKSPACE */}
          {activeTab === "pass_layout" && (
            <AdminTabPassLayout
  activeConvocationYear={activeConvocationYear}
  activeTab={activeTab}
  convocationSessions={convocationSessions}
  execPassEditorCommand={execPassEditorCommand}
  handlePassIframeLoad={handlePassIframeLoad}
  handleSavePassDates={handleSavePassDates}
  handleUpdatePassTemplate={handleUpdatePassTemplate}
  initialPassTemplateBody={initialPassTemplateBody}
  insertPassPlaceholderAtCursor={insertPassPlaceholderAtCursor}
  loading={loading}
  passIframeRef={passIframeRef}
  passSessionOverrides={passSessionOverrides}
  passTemplateSubject={passTemplateSubject}
  selectedPassTemplateKey={selectedPassTemplateKey}
  setPassSessionOverrides={setPassSessionOverrides}
  setPassTemplateSubject={setPassTemplateSubject}
  setSelectedPassTemplateKey={setSelectedPassTemplateKey}
  setShowPassLayoutEditor={setShowPassLayoutEditor}
  showPassLayoutEditor={showPassLayoutEditor}
/>)}

          {/* STUDENT PASS GENERATION WORKSPACE */}
          {activeTab === "student_passes" && (
            <AdminTabStudentPasses
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  degrees={degrees}
  handleCancelPass={handleCancelPass}
  handleRestartPass={handleRestartPass}
  handleTriggerPass={handleTriggerPass}
  loading={loading}
  passDegreeId={passDegreeId}
  passFaculty={passFaculty}
  passStatus={passStatus}
  setPassDegreeId={setPassDegreeId}
  setPassFaculty={setPassFaculty}
/>)}

          {/* 7. ADMINISTRATOR CONTROL CENTER WORKSPACE */}
          {activeTab === "accounts" && staffUser?.role === "Administrator" && (
            <AdminTabAccounts
  activeTab={activeTab}
  handleCreateStaff={handleCreateStaff}
  handleDeleteStaff={handleDeleteStaff}
  handleToggleStaffStatus={handleToggleStaffStatus}
  loading={loading}
  newStaffConfirmPassword={newStaffConfirmPassword}
  newStaffEmail={newStaffEmail}
  newStaffName={newStaffName}
  newStaffPassword={newStaffPassword}
  newStaffRole={newStaffRole}
  newStaffUsername={newStaffUsername}
  setNewStaffConfirmPassword={setNewStaffConfirmPassword}
  setNewStaffEmail={setNewStaffEmail}
  setNewStaffName={setNewStaffName}
  setNewStaffPassword={setNewStaffPassword}
  setNewStaffRole={setNewStaffRole}
  setNewStaffUsername={setNewStaffUsername}
  staffList={staffList}
  staffUser={staffUser}
/>)}

          {/* DATABASE MANAGEMENT WORKSPACE */}
          {activeTab === "db_maintenance" &&
            staffUser?.role === "Administrator" && (
              <AdminTabDbMaintenance
  activeTab={activeTab}
  handleDownloadBackup={handleDownloadBackup}
  isDragOver={isDragOver}
  loading={loading}
  restoreFile={restoreFile}
  restoreLoading={restoreLoading}
  restoreProgressStep={restoreProgressStep}
  setIsDragOver={setIsDragOver}
  setRestoreFile={setRestoreFile}
  setShowConfirmModal={setShowConfirmModal}
  staffUser={staffUser}
  triggerAlert={triggerAlert}
/>)}

          {/* SYSTEM AUDIT LOGS WORKSPACE */}
          {activeTab === "audit_logs" &&
            staffUser?.role === "Administrator" && (
              <AdminTabAuditLogs
  activeTab={activeTab}
  exportAuditLogsToExcel={exportAuditLogsToExcel}
  filteredAuditLogs={filteredAuditLogs}
  formatTimestampDDMMYYYY={formatTimestampDDMMYYYY}
  isLogsSpinning={isLogsSpinning}
  loadAuditLogs={loadAuditLogs}
  logDateFrom={logDateFrom}
  logDateTo={logDateTo}
  logSearchAction={logSearchAction}
  logSearchActor={logSearchActor}
  logSearchEventType={logSearchEventType}
  logSearchQuery={logSearchQuery}
  logSearchSeverity={logSearchSeverity}
  setIsLogsSpinning={setIsLogsSpinning}
  setLogDateFrom={setLogDateFrom}
  setLogDateTo={setLogDateTo}
  setLogSearchAction={setLogSearchAction}
  setLogSearchActor={setLogSearchActor}
  setLogSearchEventType={setLogSearchEventType}
  setLogSearchQuery={setLogSearchQuery}
  setLogSearchSeverity={setLogSearchSeverity}
  setVisibleAuditLogsCount={setVisibleAuditLogsCount}
  staffUser={staffUser}
  visibleAuditLogsCount={visibleAuditLogsCount}
/>)}

          {/* STUDENT REGISTRY WORKSPACE */}
          {activeTab === "registry" && (
            <AdminTabRegistry
  FACULTIES={FACULTIES}
  activeConvocationYear={activeConvocationYear}
  activeTab={activeTab}
  certGeneratingId={certGeneratingId}
  convocationSessions={convocationSessions}
  degrees={degrees}
  filteredRegistryStudents={filteredRegistryStudents}
  generateGraduationListDocx={generateGraduationListDocx}
  generateGraduationListExcel={generateGraduationListExcel}
  generateSessionDetailsDocx={generateSessionDetailsDocx}
  handleCancelIndividualCertificate={handleCancelIndividualCertificate}
  handleCancelIndividualPass={handleCancelIndividualPass}
  handleGenerateIndividualCertificate={handleGenerateIndividualCertificate}
  handleGenerateIndividualPass={handleGenerateIndividualPass}
  passGeneratingId={passGeneratingId}
  registryAttendance={registryAttendance}
  registryClass={registryClass}
  registryDegree={registryDegree}
  registryFaculty={registryFaculty}
  registrySearch={registrySearch}
  registrySession={registrySession}
  registryYear={registryYear}
  setRegistryAttendance={setRegistryAttendance}
  setRegistryClass={setRegistryClass}
  setRegistryDegree={setRegistryDegree}
  setRegistryFaculty={setRegistryFaculty}
  setRegistrySearch={setRegistrySearch}
  setRegistrySession={setRegistrySession}
  setRegistryYear={setRegistryYear}
  setVerLetterInputs={setVerLetterInputs}
  setVerLetterStudent={setVerLetterStudent}
  setVisibleRegistryCount={setVisibleRegistryCount}
  visibleRegistryCount={visibleRegistryCount}
  yearOptions={yearOptions}
/>)}

          {/* COHORT STATISTICS WORKSPACE */}
          {activeTab === "statistics" && (
            <AdminTabStatistics
  FACULTIES={FACULTIES}
  activeTab={activeTab}
  availableStaffSessions={availableStaffSessions}
  degrees={degrees}
  filteredStaffStats={filteredStaffStats}
  filteredStats={filteredStats}
  isStatsSpinning={isStatsSpinning}
  loadStatsStaff={loadStatsStaff}
  loadStatsStudents={loadStatsStudents}
  setIsStatsSpinning={setIsStatsSpinning}
  setStatsAttendanceFilter={setStatsAttendanceFilter}
  setStatsClassFilter={setStatsClassFilter}
  setStatsDegreeFilter={setStatsDegreeFilter}
  setStatsDegreeSortOrder={setStatsDegreeSortOrder}
  setStatsFacultyFilter={setStatsFacultyFilter}
  setStatsGenderFilter={setStatsGenderFilter}
  setStatsStaffProcessionFilter={setStatsStaffProcessionFilter}
  setStatsStaffSessionFilter={setStatsStaffSessionFilter}
  setStatsSubTab={setStatsSubTab}
  setStatsYear={setStatsYear}
  sortedDegreeCounts={sortedDegreeCounts}
  statsAttendanceFilter={statsAttendanceFilter}
  statsClassFilter={statsClassFilter}
  statsDegreeFilter={statsDegreeFilter}
  statsDegreeSortOrder={statsDegreeSortOrder}
  statsFacultyFilter={statsFacultyFilter}
  statsGenderFilter={statsGenderFilter}
  statsLoading={statsLoading}
  statsStaffLoading={statsStaffLoading}
  statsStaffProcessionFilter={statsStaffProcessionFilter}
  statsStaffSessionFilter={statsStaffSessionFilter}
  statsSubTab={statsSubTab}
  statsYear={statsYear}
  yearOptions={yearOptions}
/>)}

          {/* ── VERIFICATION LETTER MODAL ── */}
          {verLetterStudent && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
              onClick={() => setVerLetterStudent(null)}
            >
              <div
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Verification Letter
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {verLetterStudent.full_name ||
                        verLetterStudent.name_with_initials}
                    </p>
                  </div>
                  <button
                    onClick={() => setVerLetterStudent(null)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Modal Content - Single Column Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 animate-in fade-in duration-300">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-slate-500">
                        Your Number
                      </Label>
                      <Input
                        value={verLetterInputs.yourNumber}
                        onChange={(e) =>
                          setVerLetterInputs((p) => ({
                            ...p,
                            yourNumber: e.target.value,
                          }))
                        }
                        placeholder="Reference number"
                        className="h-8 text-xs rounded-lg bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-slate-500">
                        My Number
                      </Label>
                      <Input
                        value={verLetterInputs.myNumber}
                        onChange={(e) =>
                          setVerLetterInputs((p) => ({
                            ...p,
                            myNumber: e.target.value,
                          }))
                        }
                        placeholder="e.g. RJT/EXA/V/XXXX/XXX"
                        className="h-8 text-xs rounded-lg bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Date of Requestee's Letter
                    </Label>
                    <Input
                      value={verLetterInputs.refLetterDate}
                      onChange={(e) =>
                        setVerLetterInputs((p) => ({
                          ...p,
                          refLetterDate: e.target.value,
                        }))
                      }
                      placeholder="e.g. 10th January 2024"
                      className="h-8 text-xs rounded-lg bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Address of requestee
                    </Label>
                    <textarea
                      value={verLetterInputs.addressee}
                      onChange={(e) =>
                        setVerLetterInputs((p) => ({
                          ...p,
                          addressee: e.target.value,
                        }))
                      }
                      placeholder={
                        "The Secretary\nMinistry of Education\nColombo 07"
                      }
                      rows={3}
                      className="w-full text-xs rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-slate-500">
                        Staff Member Name
                      </Label>
                      <Input
                        value={verLetterInputs.staffName}
                        onChange={(e) =>
                          setVerLetterInputs((p) => ({
                            ...p,
                            staffName: e.target.value,
                          }))
                        }
                        placeholder="e.g. W.M.P. Wickramasinghe"
                        className="h-8 text-xs rounded-lg bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-slate-500">
                        Staff Member Designation
                      </Label>
                      <Input
                        value={verLetterInputs.staffDesignation}
                        onChange={(e) =>
                          setVerLetterInputs((p) => ({
                            ...p,
                            staffDesignation: e.target.value,
                          }))
                        }
                        placeholder="e.g. Deputy Registrar"
                        className="h-8 text-xs rounded-lg bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Medium (Optional)
                    </Label>
                    <select
                      value={verLetterInputs.medium}
                      onChange={(e) =>
                        setVerLetterInputs((p) => ({
                          ...p,
                          medium: e.target.value,
                        }))
                      }
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8"
                    >
                      <option value="">— Not Selected —</option>
                      <option value="Sinhala">Sinhala</option>
                      <option value="English">English</option>
                      <option value="Tamil">Tamil</option>
                    </select>
                    {verLetterInputs.medium && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                        Will print as section 9:{" "}
                        <span className="font-bold text-slate-600 dark:text-slate-300">
                          9. Medium - {verLetterInputs.medium}
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Student Data Preview */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3 space-y-1.5 shrink-0">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Student Data — Letter Sections Preview
                    </p>
                    <div className="grid grid-cols-1 gap-y-1 text-xs">
                      {[
                        [
                          "2. Name in Full",
                          verLetterStudent.full_name ||
                          verLetterStudent.name_with_initials,
                        ],
                        ["3. Degree", verLetterStudent.degree_name_en],
                        [
                          "4. Duration of the Degree",
                          verLetterStudent.duration ||
                          verLetterStudent.degree_duration ||
                          "-",
                        ],
                        [
                          "5. Effective Date of the Degree",
                          verLetterStudent.effective_date
                            ? (() => {
                              const parts = verLetterStudent.effective_date
                                .split("T")[0]
                                .split("-");
                              return parts.length === 3
                                ? `${parts[2]}/${parts[1]}/${parts[0]}`
                                : verLetterStudent.effective_date;
                            })()
                            : "-",
                        ],
                        [
                          "6. Graduation Date",
                          verLetterStudent.convocation_year || "-",
                        ],
                        [
                          "7. Serial No. of the Certificate",
                          verLetterStudent.certificate_number
                            ? String(verLetterStudent.certificate_number)
                            : "-",
                        ],
                        [
                          "8. Reg. NO / Index No",
                          `${verLetterStudent.registration_no || "-"}  ,  ${verLetterStudent.index_no || "-"}`,
                        ],
                        [
                          "9. Final GPA & Class",
                          `${verLetterStudent.gpa ? Number(verLetterStudent.gpa).toFixed(2) : "-"}${verLetterStudent.class ? " - " + verLetterStudent.class : ""}`,
                        ],
                        ...(verLetterInputs.medium
                          ? [["10. Medium", verLetterInputs.medium]]
                          : []),
                      ].map(([label, val]) => (
                        <div key={label as string} className="flex gap-1">
                          <span className="font-bold text-slate-600 dark:text-slate-400 shrink-0 min-w-[13rem]">
                            {label}:
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 break-all">
                            {(val as string) || "-"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0 bg-slate-50 dark:bg-slate-900/50">
                  <Button
                    variant="outline"
                    onClick={() => setVerLetterStudent(null)}
                    disabled={verLetterGenerating}
                    className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDownloadVerificationLetter}
                    disabled={verLetterGenerating}
                    className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-violet-500/20 disabled:opacity-70"
                  >
                    {verLetterGenerating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" />
                        Download Letter
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Bulk Degree Ingestion Staging Dialog Modal */}
      {showDegreeStagingModal && degreeStagingResults.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-5xl max-h-[90vh] rounded-3xl relative shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-950 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Upload className="h-5 w-5 text-blue-500 animate-pulse" />
                    Degree Ingestion Staging Preview
                  </CardTitle>
                  <CardDescription className="text-[10px] text-slate-500 mt-1">
                    Review parsed degree row validation before database
                    execution.
                  </CardDescription>
                </div>
                <button
                  onClick={() => setShowDegreeStagingModal(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
                  title="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6">
              {renderDegreeStagingGrid(true)}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bulk Ingestion Staging Dialog Modal */}
      {showStagingModal && stagingResults.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-6xl max-h-[90vh] rounded-3xl relative shadow-2xl flex flex-col overflow-hidden">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-950 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Upload className="h-5 w-5 text-blue-500 animate-pulse" />
                    Staging Validation Preview
                  </CardTitle>
                  <CardDescription className="text-[10px] text-slate-500 mt-1">
                    Review parsed row validation before database execution.
                  </CardDescription>
                </div>
                <button
                  onClick={() => setShowStagingModal(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
                  title="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6">
              {renderStagingGrid(true)}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Degree Modal */}
      {editingDegree && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl relative shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-950 dark:text-white">
                  Edit Degree Details
                </CardTitle>
                <button
                  type="button"
                  onClick={() => setEditingDegree(null)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleUpdateDegree} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">
                    Faculty
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {editingDegree.faculty}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">
                    Degree No
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {editingDegree.degree_no}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="editEn"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Name (English)
                  </Label>
                  <Input
                    id="editEn"
                    required
                    value={editEn}
                    onChange={(e) => setEditEn(e.target.value)}
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="editSi"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Name (Sinhala)
                  </Label>
                  <Input
                    id="editSi"
                    required
                    value={editSi}
                    onChange={(e) => setEditSi(e.target.value)}
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="editTa"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Name (Tamil)
                  </Label>
                  <Input
                    id="editTa"
                    required
                    value={editTa}
                    onChange={(e) => setEditTa(e.target.value)}
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="editType"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Type
                  </Label>
                  <select
                    id="editType"
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as any)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg focus:outline-none h-9"
                  >
                    <option value="Internal">Internal</option>
                    <option value="External">External</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="editStartDate"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      Start Date
                    </Label>
                    <Input
                      id="editStartDate"
                      type="date"
                      value={editStartDate}
                      onChange={(e) => setEditStartDate(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="editDuration"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      Duration
                    </Label>
                    <select
                      id="editDuration"
                      value={editDuration}
                      onChange={(e) => setEditDuration(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg focus:outline-none h-9 font-medium"
                    >
                      <option value="">Select Duration...</option>
                      {DEGREE_DURATIONS.map((dur) => (
                        <option key={dur} value={dur}>
                          {dur}
                        </option>
                      ))}
                      {editDuration && !DEGREE_DURATIONS.includes(editDuration) && (
                        <option value={editDuration}>{editDuration}</option>
                      )}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingDegree(null)}
                    className="border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold h-9"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
      {/* Add Degree Pop-up Modal */}
      {showAddDegreeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowAddDegreeModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base font-bold text-slate-950 dark:text-white">
                Add University Degree
              </CardTitle>
              <CardDescription className="text-[11px] text-slate-500">
                Official multi-lingual metadata registry.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <form
                onSubmit={async (e) => {
                  await handleAddDegree(e);
                  setShowAddDegreeModal(false);
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label
                    htmlFor="degFaculty"
                    className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-"
                  >
                    Faculty
                  </Label>
                  <select
                    id="degFaculty"
                    value={degFaculty}
                    onChange={(e) => setDegFaculty(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-400 px-3 py-2 rounded-lg focus:outline-none h-9"
                  >
                    {FACULTIES.map((fac) => (
                      <option key={fac} value={fac}>
                        {fac}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Degree No
                  </Label>
                  <div className="p-3 bg-slate-100/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-900 rounded-xl">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {degNo}
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="degEn"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Name (English)
                  </Label>
                  <Input
                    id="degEn"
                    required
                    value={degEn}
                    onChange={(e) => setDegEn(e.target.value)}
                    placeholder="BSc in Computer Science"
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="degSi"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Name (Sinhala)
                  </Label>
                  <Input
                    id="degSi"
                    required
                    value={degSi}
                    onChange={(e) => setDegSi(e.target.value)}
                    placeholder="පරිගණක විද්‍යා උපාධිය"
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="degTa"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Name (Tamil)
                  </Label>
                  <Input
                    id="degTa"
                    required
                    value={degTa}
                    onChange={(e) => setDegTa(e.target.value)}
                    placeholder="கணினி அறிவியல் பட்டம்"
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="degType"
                    className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                  >
                    Degree Type
                  </Label>
                  <select
                    id="degType"
                    value={degType}
                    onChange={(e) => setDegType(e.target.value as any)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg focus:outline-none h-9"
                  >
                    <option value="Internal">Internal</option>
                    <option value="External">External</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="degStartDate"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      Start Date
                    </Label>
                    <Input
                      id="degStartDate"
                      type="date"
                      value={degStartDate}
                      onChange={(e) => setDegStartDate(e.target.value)}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 text-xs rounded-lg h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="degDuration"
                      className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                    >
                      Duration
                    </Label>
                    <select
                      id="degDuration"
                      value={degDuration}
                      onChange={(e) => setDegDuration(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg focus:outline-none h-9 font-medium"
                    >
                      <option value="">Select Duration...</option>
                      {DEGREE_DURATIONS.map((dur) => (
                        <option key={dur} value={dur}>
                          {dur}
                        </option>
                      ))}
                      {degDuration && !DEGREE_DURATIONS.includes(degDuration) && (
                        <option value={degDuration}>{degDuration}</option>
                      )}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddDegreeModal(false)}
                    className="border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold h-9"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Register Degree"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Destructive System Restore Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => {
                setShowConfirmModal(false);
                setConfirmText("");
              }}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <CardHeader className="p-0 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1.5 bg-red-500/10 text-red-655 dark:text-red-405 rounded-lg">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <CardTitle className="text-base font-extrabold text-red-655 dark:text-red-500">
                  Destructive System Restore
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                This operation will permanently drop current tables and
                overwrite all existing data and media assets. This action cannot
                be undone.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="confirmRestoreInput"
                  className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400"
                >
                  Type 'RESTORE' to confirm
                </Label>
                <Input
                  id="confirmRestoreInput"
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type RESTORE"
                  className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-650 rounded-xl text-xs h-9 font-bold"
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowConfirmModal(false);
                    setConfirmText("");
                  }}
                  className="text-xs font-semibold h-9 rounded-xl px-4 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleExecuteRestore}
                  disabled={confirmText !== "RESTORE" || restoreLoading}
                  className="bg-red-600 hover:bg-red-750 text-white font-bold h-9 rounded-xl text-xs px-4 shadow shadow-red-500/15"
                >
                  Yes, Restore System
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Groups Modal */}
      {showEditGroupsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowEditGroupsModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Edit Groups (Faculties)
                </h2>
                <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-0.5">
                  Add, list, rename, or remove university groups/faculties.
                </p>
              </div>
              <button
                onClick={() => setShowEditGroupsModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Warning if registry is locked */}
              {hasStudents && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-800 dark:text-amber-455 leading-relaxed font-semibold">
                    Note: Existing groups cannot be renamed or removed because
                    candidate records exist in database. New groups can still be
                    added.
                  </p>
                </div>
              )}

              {/* Add Group Form */}
              <form onSubmit={handleAddFaculty} className="flex gap-2">
                <Input
                  required
                  disabled={loading}
                  value={newFacultyName}
                  onChange={(e) => setNewFacultyName(e.target.value)}
                  placeholder="e.g. Faculty of Technology"
                  className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 text-xs rounded-xl h-9 flex-1"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-xl px-4 shadow shadow-blue-500/20 shrink-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Add Group"
                  )}
                </Button>
              </form>

              {/* Groups List */}
              <div className="border border-slate-100 dark:border-slate-900 rounded-xl divide-y divide-slate-100 dark:divide-slate-900 overflow-hidden bg-slate-50/50 dark:bg-slate-950/20">
                {facultiesList.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 italic">
                    No groups/faculties registered.
                  </div>
                ) : (
                  facultiesList.map((fac) => (
                    <div
                      key={fac.id}
                      className="flex items-center justify-between p-3 text-xs gap-3"
                    >
                      {renamingFacultyId === fac.id ? (
                        <div className="flex flex-1 gap-2 items-center">
                          <Input
                            type="text"
                            value={renamingFacultyName}
                            onChange={(e) =>
                              setRenamingFacultyName(e.target.value)
                            }
                            className="h-8 text-xs flex-1 bg-white dark:bg-slate-950"
                          />
                          <Button
                            size="xs"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-8 px-2"
                            onClick={() =>
                              handleRenameFaculty(fac.id, renamingFacultyName)
                            }
                          >
                            Save
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            className="h-8 px-2"
                            onClick={() => setRenamingFacultyId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {fac.name}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <Button
                              variant="ghost"
                              size="xs"
                              disabled={hasStudents || loading}
                              onClick={() => {
                                setRenamingFacultyId(fac.id);
                                setRenamingFacultyName(fac.name || "");
                              }}
                              className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-lg p-1 h-7 text-[10px]"
                            >
                              Rename
                            </Button>
                            <Button
                              variant="ghost"
                              size="xs"
                              disabled={hasStudents || loading}
                              onClick={() =>
                                handleDeleteFaculty(fac.id, fac.name)
                              }
                              className="text-red-500 hover:text-red-750 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg p-1 h-7 text-[10px]"
                            >
                              Remove
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0 bg-slate-50 dark:bg-slate-900/50">
              <Button
                onClick={() => setShowEditGroupsModal(false)}
                className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                variant="outline"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Sessions Modal */}
      {showEditSessionsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowEditSessionsModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Edit Sessions
                </h2>
                <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-0.5">
                  Add, list, rename, or remove convocation sessions.
                </p>
              </div>
              <button
                onClick={() => setShowEditSessionsModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Warning if registry is locked */}
              {hasStudents && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-800 dark:text-amber-455 leading-relaxed font-semibold">
                    Note: Sessions with allocated degrees cannot be removed until
                    their allocations are cleared. Unallocated sessions can be
                    removed. New sessions can be added, and session details
                    (name, date, time) can be edited.
                  </p>
                </div>
              )}

              {/* Add Session Form */}
              <form onSubmit={handleAddSession} className="flex gap-2">
                <Input
                  required
                  type="number"
                  min="1"
                  disabled={loading}
                  value={newSessionNumber}
                  onChange={(e) => setNewSessionNumber(e.target.value)}
                  placeholder="No."
                  className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 text-xs rounded-xl h-9 w-20"
                />
                <Input
                  required
                  disabled={loading}
                  value={newSessionName}
                  onChange={(e) => setNewSessionName(e.target.value)}
                  placeholder="e.g. Session 1 - Morning"
                  className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 text-xs rounded-xl h-9 flex-1"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-xl px-4 shadow shadow-blue-500/20 shrink-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Add Session"
                  )}
                </Button>
              </form>

              {/* Sessions List */}
              <div className="border border-slate-100 dark:border-slate-900 rounded-xl divide-y divide-slate-100 dark:divide-slate-900 overflow-hidden bg-slate-50/50 dark:bg-slate-950/20">
                {convocationSessions.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 italic">
                    No sessions registered in system parameters.
                  </div>
                ) : (
                  convocationSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="flex items-center justify-between p-3 text-xs gap-3"
                    >
                      {renamingSessionId === sess.id ? (
                        <div className="flex flex-wrap gap-2 items-center flex-1">
                          <div className="flex gap-2 items-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400">No:</span>
                            <Input
                              type="number"
                              disabled={hasStudents || loading}
                              value={renamingSessionNumber}
                              onChange={(e) =>
                                setRenamingSessionNumber(e.target.value)
                              }
                              className="h-8 text-xs w-16 bg-white dark:bg-slate-950"
                            />
                          </div>
                          <div className="flex gap-2 items-center flex-1 min-w-[120px]">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Name:</span>
                            <Input
                              type="text"
                              disabled={loading}
                              value={renamingSessionName}
                              onChange={(e) =>
                                setRenamingSessionName(e.target.value)
                              }
                              className="h-8 text-xs flex-1 bg-white dark:bg-slate-950"
                            />
                          </div>
                          <div className="flex gap-2 items-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Date:</span>
                            <Input
                              type="date"
                              disabled={loading}
                              value={renamingSessionDate}
                              onChange={(e) => setRenamingSessionDate(e.target.value)}
                              className="h-8 text-xs w-36 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900"
                            />
                          </div>
                          <div className="flex gap-2 items-center">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Time:</span>
                            <Input
                              type="time"
                              disabled={loading}
                              value={renamingSessionTime}
                              onChange={(e) => setRenamingSessionTime(e.target.value)}
                              className="h-8 text-xs w-28 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900"
                            />
                          </div>
                          <div className="flex gap-1.5 ml-auto">
                            <Button
                              size="xs"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-8 px-2"
                              onClick={() =>
                                handleRenameSession(
                                  sess.id,
                                  parseInt(renamingSessionNumber),
                                  renamingSessionName,
                                  renamingSessionDate,
                                  renamingSessionTime
                                )
                              }
                            >
                              Save
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              className="h-8 px-2"
                              onClick={() => setRenamingSessionId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-col gap-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="bg-blue-100 dark:bg-blue-955 text-blue-700 dark:text-blue-450 px-2 py-0.5 rounded text-[10px] font-black font-mono">
                                Num {sess.session_number}
                              </span>
                              <span className="font-bold text-slate-800 dark:text-slate-200 font-sans">
                                {sess.session_name}
                              </span>
                            </div>
                            <div className="flex gap-3 text-[10px] text-slate-500 dark:text-slate-400 font-semibold font-mono">
                              <span>Date: {sess.session_date ? formatSessionDate(sess.session_date) : "—"}</span>
                              <span>Time: {sess.session_time ? formatSessionTime(sess.session_time) : "—"}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              variant="ghost"
                              size="xs"
                              disabled={loading}
                              onClick={() => {
                                setRenamingSessionId(sess.id);
                                setRenamingSessionNumber(
                                  sess.session_number.toString(),
                                );
                                setRenamingSessionName(sess.session_name || "");
                                setRenamingSessionDate(sess.session_date || "");
                                setRenamingSessionTime(sess.session_time || "");
                              }}
                              className="text-blue-500 hover:text-blue-755 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-lg p-1 h-7 text-[10px]"
                            >
                              Edit Details
                            </Button>
                            <Button
                              variant="ghost"
                              size="xs"
                              disabled={
                                loading ||
                                (sess.allocatedDegrees &&
                                  sess.allocatedDegrees.length > 0)
                              }
                              title={
                                sess.allocatedDegrees &&
                                  sess.allocatedDegrees.length > 0
                                  ? "Cannot remove session with allocated degrees"
                                  : "Remove session"
                              }
                              onClick={() =>
                                handleDeleteSession(
                                  sess.id,
                                  sess.session_number,
                                )
                              }
                              className="text-red-500 hover:text-red-755 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg p-1 h-7 text-[10px] disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              Remove
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0 bg-slate-50 dark:bg-slate-900/50">
              <Button
                onClick={() => setShowEditSessionsModal(false)}
                className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                variant="outline"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Onboarding Modal */}
      {showManualAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowManualAddModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Add Student Manually</span>
                  <InfoTooltip content="Input candidate details for manual ingestion into the convocation registry." />
                </h2>
                <p className="text-[11px] text-slate-550 mt-0.5">
                  Input details for manual ingestion. If seating has been
                  allocated, they will seat at the end of their class.
                </p>
              </div>
              <button
                onClick={() => setShowManualAddModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content - Scrollable Form */}
            <form
              onSubmit={handleAddManualStudent}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Registration Number
                  </Label>
                  <Input
                    required
                    value={manualStudent.registration_no}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        registration_no: e.target.value,
                      }))
                    }
                    placeholder="e.g. ITT/2022/101"
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Index Number
                  </Label>
                  <Input
                    value={manualStudent.index_no}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        index_no: e.target.value,
                      }))
                    }
                    placeholder="e.g. 1234"
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    NIC Number
                  </Label>
                  <Input
                    required
                    value={manualStudent.nic_no}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        nic_no: e.target.value,
                      }))
                    }
                    placeholder="e.g. 200012345678 or 981020555V"
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Effective Date
                  </Label>
                  <Input
                    type="date"
                    required
                    value={manualStudent.effective_date}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        effective_date: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-slate-500">
                  Name with Initials
                </Label>
                <Input
                  required
                  value={manualStudent.name_with_initials}
                  onChange={(e) =>
                    setManualStudent((p) => ({
                      ...p,
                      name_with_initials: e.target.value,
                    }))
                  }
                  placeholder="e.g. A.B. Silva"
                  className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-slate-500">
                  Full Name
                </Label>
                <Input
                  required
                  value={manualStudent.full_name}
                  onChange={(e) =>
                    setManualStudent((p) => ({
                      ...p,
                      full_name: e.target.value,
                    }))
                  }
                  placeholder="e.g. Aruni B. Silva"
                  className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Email Address
                  </Label>
                  <Input
                    type="email"
                    required
                    value={manualStudent.email}
                    onChange={(e) =>
                      setManualStudent((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="e.g. candidate@domain.com"
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Contact Number
                  </Label>
                  <Input
                    required
                    value={manualStudent.contact_no}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        contact_no: e.target.value,
                      }))
                    }
                    placeholder="e.g. 0771234567"
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-slate-500">
                  Residential Address
                </Label>
                <Input
                  required
                  value={manualStudent.address}
                  onChange={(e) =>
                    setManualStudent((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="e.g. Colombo Road, Anuradhapura"
                  className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Faculty (Group)
                  </Label>
                  <select
                    required
                    value={manualStudent.faculty}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        faculty: e.target.value,
                      }))
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-800 dark:text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none h-8.5"
                  >
                    <option value="">Select Faculty...</option>
                    {facultiesList.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Degree
                  </Label>
                  <select
                    required
                    value={manualStudent.degree_id}
                    onChange={(e) =>
                      setManualStudent((p) => ({
                        ...p,
                        degree_id: e.target.value,
                      }))
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none h-8.5"
                  >
                    <option value="">Select Degree...</option>
                    {degrees
                      .filter(
                        (d: any) =>
                          !manualStudent.faculty ||
                          d.faculty === manualStudent.faculty,
                      )
                      .map((d: any) => (
                        <option key={d.id} value={d.id}>
                          {d.name_en}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    FGPA
                  </Label>
                  <Input
                    value={manualStudent.gpa}
                    onChange={(e) =>
                      setManualStudent((p) => ({ ...p, gpa: e.target.value }))
                    }
                    placeholder="e.g. 3.75"
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Class
                  </Label>
                  <select
                    value={manualStudent.class}
                    onChange={(e) =>
                      setManualStudent((p) => ({ ...p, class: e.target.value }))
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none h-8.5"
                  >
                    <option value="">Select Class...</option>
                    <option value="First Class">First Class</option>
                    <option value="Second Class (Upper Division)">
                      Second Class (Upper Division)
                    </option>
                    <option value="Second Class (Lower Division)">
                      Second Class (Lower Division)
                    </option>
                    <option value="Merit">Merit</option>
                    <option value="Pass">Pass</option>
                  </select>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0 bg-slate-50 dark:bg-slate-900/50 -mx-6 -mb-6 px-6 py-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowManualAddModal(false)}
                  disabled={loading}
                  className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add Student"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Editor Modal */}
      {editingStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setEditingStudent(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Edit Candidate Details
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Modify database records. Edits will generate logs inside the
                  System Audit table.
                </p>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content - Scrollable Form */}
            <form
              onSubmit={handleUpdateStudentDetails}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Registration Number
                  </Label>
                  <Input
                    required
                    value={editingStudent.registration_no || ""}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        registration_no: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Index Number
                  </Label>
                  <Input
                    required
                    value={editingStudent.index_no || ""}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        index_no: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    NIC Number
                  </Label>
                  <Input
                    required
                    value={editingStudent.nic_no || ""}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        nic_no: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Effective Date
                  </Label>
                  <Input
                    type="date"
                    required
                    value={
                      editingStudent.effective_date
                        ? editingStudent.effective_date.split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        effective_date: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Degree Program & Faculty Reassignment Section (Administrator Only) */}
              {staffUser?.role === "Administrator" && (
                <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800">
                  <Label className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-blue-500" />
                    Degree Program & Faculty Reassignment
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-slate-400">
                        Faculty
                      </Label>
                      <select
                        value={editingStudent.faculty || ""}
                        onChange={(e) => {
                          const selectedFac = e.target.value;
                          setEditingStudent((p: any) => {
                            const curDeg = degrees.find((d: any) => d.id === p.degree_id);
                            const keepDeg = curDeg && curDeg.faculty === selectedFac;
                            return {
                              ...p,
                              faculty: selectedFac,
                              degree_id: keepDeg ? p.degree_id : "",
                            };
                          });
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none h-8.5"
                      >
                        <option value="">Select Faculty...</option>
                        {Array.from(
                          new Set([
                            ...facultiesList.map((f: any) => f.name || f),
                            ...degrees.map((d: any) => d.faculty),
                          ])
                        )
                          .filter(Boolean)
                          .map((facName: any) => (
                            <option key={facName} value={facName}>
                              {facName}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-slate-400">
                        Degree Program
                      </Label>
                      <select
                        value={editingStudent.degree_id || ""}
                        onChange={(e) => {
                          const newDegId = e.target.value;
                          const targetDeg = degrees.find((d: any) => d.id === newDegId);
                          setEditingStudent((p: any) => ({
                            ...p,
                            degree_id: newDegId,
                            faculty: targetDeg ? targetDeg.faculty : p.faculty,
                          }));
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none h-8.5"
                      >
                        <option value="">Select Degree Program...</option>
                        {degrees
                          .filter(
                            (d: any) =>
                              !editingStudent.faculty ||
                              d.faculty === editingStudent.faculty
                          )
                          .map((d: any) => (
                            <option key={d.id} value={d.id}>
                              {d.name_en} 
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Reassigning degree automatically updates candidate faculty, resets seating, and preserves all submitted candidate responses.
                  </p>
                </div>
              )}

              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-slate-500">
                  Name with Initials
                </Label>
                <Input
                  required
                  value={editingStudent.name_with_initials || ""}
                  onChange={(e) =>
                    setEditingStudent((p: any) => ({
                      ...p,
                      name_with_initials: e.target.value,
                    }))
                  }
                  className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-slate-500">
                  Full Name
                </Label>
                <Input
                  required
                  value={editingStudent.full_name || ""}
                  onChange={(e) =>
                    setEditingStudent((p: any) => ({
                      ...p,
                      full_name: e.target.value,
                    }))
                  }
                  className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    FGPA
                  </Label>
                  <Input
                    value={editingStudent.gpa || ""}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        gpa: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Class
                  </Label>
                  <select
                    value={normalizeClassValue(editingStudent.class)}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        class: e.target.value,
                      }))
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none h-8.5"
                  >
                    <option value="">No Class / General Degree</option>
                    <option value="First Class">First Class</option>
                    <option value="Second Class (Upper Division)">
                      Second Class (Upper Division)
                    </option>
                    <option value="Second Class (Lower Division)">
                      Second Class (Lower Division)
                    </option>
                    <option value="Pass">Pass</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Contact Number
                  </Label>
                  <Input
                    required
                    value={editingStudent.contact_no || ""}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        contact_no: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Email Address
                  </Label>
                  <Input
                    required
                    type="email"
                    value={editingStudent.email || ""}
                    onChange={(e) =>
                      setEditingStudent((p: any) => ({
                        ...p,
                        email: e.target.value,
                      }))
                    }
                    className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-slate-500">
                  Residential Address
                </Label>
                <Input
                  required
                  value={editingStudent.address || ""}
                  onChange={(e) =>
                    setEditingStudent((p: any) => ({
                      ...p,
                      address: e.target.value,
                    }))
                  }
                  className="h-8.5 text-xs rounded-lg bg-white dark:bg-slate-950"
                />
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0 bg-slate-50 dark:bg-slate-900/50 -mx-6 -mb-6 px-6 py-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingStudent(null)}
                  disabled={loading}
                  className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-slate-200 dark:border-slate-900 transition-colors duration-200">
        <DeveloperCredits isOpen={isDevCreditsOpen} onClose={() => setIsDevCreditsOpen(false)} />
      </footer>

      {/* Floating Theme Toggle for Mobile Screens */}
      <div className="fixed bottom-6 right-6 z-50 sm:hidden">
        <ThemeToggle mode="single" />
      </div>

      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md mx-6 rounded-2xl relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider">
                {confirmDialog.title}
              </CardTitle>
              <CardDescription className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {confirmDialog.message}
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-end gap-2 p-6 pt-0 border-none bg-transparent">
              <Button
                variant="ghost"
                onClick={() => setConfirmDialog(null)}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-bold"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDialog.onConfirm}
                className={
                  confirmDialog.confirmVariant === "danger"
                    ? "bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg px-4 h-9 shadow"
                    : "bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg px-4 h-9 shadow"
                }
              >
                {confirmDialog.confirmLabel || "Confirm"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Command Palette Component */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        tabs={[
          { id: "audit", label: "Student Audit Center", category: "Registry", icon: <UserCheck className="h-4 w-4" />, description: "Audit, verify, and approve graduand records", keywords: ["audit", "verify", "student", "approve"] },
          { id: "academic_staff", label: "Academic Staff Management", category: "Staff", icon: <Users className="h-4 w-4" />, description: "Overview of staff onboarding, staff audit center, email dispatcher, and seating", keywords: ["staff", "academic", "magic link", "seating", "cloak", "convocation"] },
          { id: "staff_onboarding", label: "Staff Onboarding", category: "Staff", icon: <Upload className="h-4 w-4" />, description: "Upload CSV dataset to onboard academic staff members", keywords: ["staff", "onboarding", "import", "csv", "academic"] },
          { id: "staff_dispatch", label: "Staff Email Dispatcher", category: "Staff", icon: <Mail className="h-4 w-4" />, description: "Dispatch magic links and seating confirmation emails to staff", keywords: ["staff", "email", "dispatch", "magic link", "confirmation"] },
          { id: "staff_audit", label: "Staff Audit Center", category: "Staff", icon: <CheckCircle2 className="h-4 w-4" />, description: "Audit, verify, edit details, and approve staff records before seating allocation", keywords: ["staff", "audit", "center", "approve", "verify", "correction"] },
          { id: "staff_seating", label: "Staff Seating Allocation", category: "Staff", icon: <Layers className="h-4 w-4" />, description: "Manage seating order and seat numbers for academic staff", keywords: ["staff", "seating", "allocation", "seats"] },
          { id: "staff_registry", label: "Staff Registry Directory", category: "Staff", icon: <Users className="h-4 w-4" />, description: "Search, filter, and view all academic staff member records", keywords: ["staff", "registry", "list", "directory"] },
          {id: "session_allocation", label: "Session Allocation", category: "Convocation", icon: <Calendar className="h-4 w-4" />, description: "Manage session dates, times, venues, and faculty groups", keywords: ["session", "schedule", "time", "date", "venue"] },
          { id: "student_passes", label: "Student Pass Generation", category: "Student Management", icon: <IdCard className="h-4 w-4" />, description: "Generate and download convocation entry passes", keywords: ["pass", "ticket", "entry", "qr", "gate"] },
          { id: "seating", label: "Student Seating Allocation", category: "Convocation", icon: <Layers className="h-4 w-4" />, description: "Execute automatic seat number assignment for students", keywords: ["seat", "number", "allocation", "hall"] },
          { id: "statistics", label: "Cohort Demographics & Stats", category: "Analytics", icon: <BarChart3 className="h-4 w-4" />, description: "View gender ratios, degree breakdowns, and GPA analytics", keywords: ["stats", "analytics", "gender", "ratio", "chart", "demographics"] },
          { id: "registry", label: "Student Registry List", category: "Registry", icon: <Users className="h-4 w-4" />, description: "Filter, search, and manage all registered graduands", keywords: ["registry", "list", "search", "filter", "all"] },
          { id: "cert_layout", label: "Certificate Layout Manager", category: "Convocation", icon: <FileText className="h-4 w-4" />, description: "Customize certificate layout coordinates, preambles, and signatures", keywords: ["layout", "designer", "text", "signature", "preamble"] },
          { id: "pass_layout", label: "Student Pass Layout Editor", category: "Convocation", icon: <Edit3 className="h-4 w-4" />, description: "Customize 4-page student pass templates and date/time strings", keywords: ["pass", "layout", "editor", "template", "page"] },
          { id: "print", label: "Certificate Generation", category: "Student Management", icon: <Download className="h-4 w-4" />, description: "Batch generate official PDF degree certificates", keywords: ["cert", "print", "pdf", "generate", "download"] },
          { id: "dispatch", label: "Student Email Dispatcher", category: "Communication", icon: <Mail className="h-4 w-4" />, description: "Send magic links, rejection notices, and confirmation emails to students", keywords: ["email", "dispatch", "mail", "send", "magic link"] },
          { id: "email_templates", label: "Email Template Editor", category: "Communication", icon: <Edit3 className="h-4 w-4" />, description: "Edit email subject lines and body HTML/text", keywords: ["template", "body", "editor", "subject"] },
          { id: "audit_logs", label: "System Audit Logs", category: "Administration", icon: <Clock className="h-4 w-4" />, description: "View immutable security events and administrative history", keywords: ["logs", "events", "audit", "security", "history"] },
          { id: "accounts", label: "System Staff & Admin Accounts", category: "Administration", icon: <ShieldCheck className="h-4 w-4" />, description: "Manage system administrator and staff user accounts", keywords: ["accounts", "staff", "admin", "users", "passwords"] },
          { id: "degrees", label: "Course / Degree Manager", category: "Settings", icon: <Award className="h-4 w-4" />, description: "Configure degree programs, codes, and degree numbers", keywords: ["degree", "course", "manager", "code", "faculty"] },
          { id: "ingest", label: "Student Onboarding", category: "Settings", icon: <Upload className="h-4 w-4" />, description: "Upload CSV/Excel student datasets for convocation", keywords: ["ingest", "upload", "csv", "excel", "onboarding"] },
          { id: "timeline", label: "Timeline & Registration Window", category: "Settings", icon: <Calendar className="h-4 w-4" />, description: "Open/close student self-service registration window", keywords: ["timeline", "window", "dates", "open", "close"] },
          { id: "db_maintenance", label: "Database Maintenance & Backup", category: "System", icon: <Database className="h-4 w-4" />, description: "Backup database, restore snapshots, and clean tables", keywords: ["backup", "database", "restore", "snapshot", "maintenance"] },
        ].filter(tab => staffUser.role === "Administrator" || !adminOnlyTabs.has(tab.id))}
        actions={[
          {
            id: "act_refresh",
            label: "Refresh Data & Clear Cache",
            category: "System",
            icon: <RotateCw className="h-4 w-4" />,
            description: "Flush query cache and reload active workspace",
            onExecute: () => {
              clearFetchCache();
              window.location.reload();
            },
          },
          {
            id: "act_verify_page",
            label: "Open Certificate Verification Portal",
            category: "Navigation",
            icon: <ExternalLink className="h-4 w-4" />,
            description: "Open public credential verification page (/verify)",
            onExecute: () => {
              window.open(sitePath("/verify/"), "_blank");
            },
          },
          {
            id: "act_logout",
            label: "Log Out of Console",
            category: "Security",
            icon: <LogOut className="h-4 w-4" />,
            description: "End session and log out of administrative console",
            onExecute: async () => {
              handleLogout();
            },
          },
        ]}
        onSelectTab={(tabId) => {
          if (tabId === "staff_onboarding") {
            setActiveTab("academic_staff");
            setStaffSubTab("import");
          } else if (tabId === "staff_dispatch") {
            setActiveTab("academic_staff");
            setStaffSubTab("dispatch");
          } else if (tabId === "staff_audit") {
            setActiveTab("academic_staff");
            setStaffSubTab("change_requests");
          } else if (tabId === "staff_seating") {
            setActiveTab("academic_staff");
            setStaffSubTab("seating");
          } else if (tabId === "staff_registry") {
            setActiveTab("academic_staff");
            setStaffSubTab("directory");
          } else {
            setActiveTab(tabId as any);
          }
        }}
        onSelectStaff={(staffId) => {
          setActiveTab("academic_staff");
          setStaffSubTab("directory");
        }}
        onSelectStudent={(studentId) => {
          setActiveTab("registry");
          fetch(`/api/admin/review?id=${studentId}`)
            .then((r) => r.json())
            .then((res) => {
              if (res.data && res.data.length > 0) {
                setRegistrySearch(res.data[0].registration_no || res.data[0].name_with_initials || "");
              }
            })
            .catch(() => { });
        }}
        onSelectDegree={(degreeId, degreeCode) => {
          setRegistryDegree(degreeId);
          setActiveTab("registry");
        }}
        onSelectSession={(sessionId, sessionNum) => {
          setActiveTab("session_allocation");
        }}
      />

      {/* Batch Progress Overlay */}
      <BatchProgressOverlay
        isOpen={batchProgress.isOpen}
        title={batchProgress.title}
        subtitle={batchProgress.subtitle}
        currentCount={batchProgress.currentCount}
        totalCount={batchProgress.totalCount}
        currentItemName={batchProgress.currentItemName}
        isComplete={batchProgress.isComplete}
        errorMsg={batchProgress.errorMsg}
        onClose={() => setBatchProgress((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
