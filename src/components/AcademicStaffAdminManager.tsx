'use client';

import { demoFetch as fetch } from "@/demo";
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell
} from '@/components/ui/table';
import {
  Users, Upload, Send, CheckCircle2, ShieldAlert, Loader2, Search,
  Filter, FileText, Check, X, ArrowUp, ArrowDown, Eye, Mail, Award, Calendar, Trash2, Plus, AlertTriangle, ChevronUp, ChevronDown, AlertCircle, Edit, RefreshCw, GripVertical, Building2, Info, Download
} from 'lucide-react';
import { InfoTooltip, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import * as XLSX from 'xlsx';
import { DesignationSelect } from '@/components/ui/DesignationSelect';
import { formatDateDDMMYYYY, ALL_STAFF_DESIGNATIONS } from '@/lib/utils';

interface AcademicStaffAdminManagerProps {
  faculties: string[];
  onFacultiesReload?: () => void;
  activeSubTab?: 'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating';
  onSubTabChange?: (tab: 'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating') => void;
  onAlert?: (success: boolean, message: string) => void;
  onConfirm?: (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel?: string,
    confirmVariant?: 'danger' | 'primary'
  ) => void;
}

const PROCESSIONS = [
  { key: 'chancellor', label: "Chancellor's Procession", defaultPrefix: 'CH-', stageOnly: true },
  { key: 'senate', label: "Senate Procession", defaultPrefix: 'SN-', stageOnly: true },
  { key: 'academic_staff', label: "Academic Staff Procession", defaultPrefix: 'AC-', stageOnly: true },
  { key: 'executive_members', label: "Executive Members Procession", defaultPrefix: 'EX-', stageOnly: true },
  { key: 'academic_support_staff', label: "Academic Support Staff Procession", defaultPrefix: 'AS-', stageOnly: false },
  { key: 'other_staff', label: "Other Staff Procession", defaultPrefix: 'OT-', stageOnly: false },
];

const PROCESSION_HIERARCHY: Record<string, number> = {
  chancellor: 1,
  senate: 2,
  academic_staff: 3,
  executive_members: 4,
  academic_support_staff: 5,
  other_staff: 6,
};


const SENATE_DESIGNATIONS = [
  'Vice Chancellor',
  'Deputy Vice Chancellor',
  'Dean',
  'Senior Professor',
  'Professor',
  'Associate Professor',
  'Registrar',
  'Librarian',
  'Bursar',
  'Head of Department',
  'Member of Senate',
];

const ACADEMIC_STAFF_DESIGNATIONS = [
  'Senior Professor',
  'Professor',
  'Associate Professor',
  'Senior Lecturer Grade I',
  'Senior Lecturer Grade II',
  'Lecturer',
  'Lecturer (Unconfirmed)',
  'Assistant Lecturer',
];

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
  const sentinelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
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

  if (!hasMore && totalCount === 0) return null;

  return (
    <div
      ref={sentinelRef}
      className="py-3 px-4 flex items-center justify-center border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-900/20 rounded-b-xl"
    >
      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium italic text-center">
        {hasMore
          ? `Showing ${Math.min(currentCount, totalCount)} of ${totalCount} records (scrolling to auto-load...)`
          : `All ${totalCount} records loaded`}
      </span>
    </div>
  );
}

export function AcademicStaffAdminManager({ faculties, onFacultiesReload, activeSubTab, onSubTabChange, onAlert, onConfirm }: AcademicStaffAdminManagerProps) {
  const [internalSuccessMsg, setInternalSuccessMsg] = useState<string | null>(null);
  const [internalErrorMsg, setInternalErrorMsg] = useState<string | null>(null);
  const [internalConfirmDialog, setInternalConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    confirmVariant?: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);

  const sanitizeErrorMessage = (msg?: string) => {
    if (!msg) return 'An unexpected error occurred. Please try again.';
    if (msg.includes('Row ') || msg.includes('already registered to')) {
      return msg;
    }
    if (msg.includes('duplicate key') || msg.includes('23505')) {
      return 'A staff member with this UPF Number, NIC, or Email is already registered.';
    }
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return 'Unable to communicate with the server. Please check your network connection.';
    }
    if (msg.includes('SELECT') || msg.includes('WHERE') || msg.includes('postgres') || msg.includes('stack')) {
      return 'An internal processing error occurred while managing staff records. Please try again.';
    }
    return msg;
  };

  const triggerAlert = (success: boolean, msg: string) => {
    const cleanMsg = success ? msg : sanitizeErrorMessage(msg);
    if (onAlert) {
      onAlert(success, cleanMsg);
    } else {
      if (success) {
        setInternalSuccessMsg(cleanMsg);
        setTimeout(() => setInternalSuccessMsg(null), 5000);
      } else {
        setInternalErrorMsg(cleanMsg);
        setTimeout(() => setInternalErrorMsg(null), 5000);
      }
    }
  };

  const showConfirm = (
    title: string,
    message: string,
    onConfirmAction: () => void,
    confirmLabel = 'Confirm',
    confirmVariant: 'danger' | 'primary' = 'danger'
  ) => {
    if (onConfirm) {
      onConfirm(title, message, onConfirmAction, confirmLabel, confirmVariant);
    } else {
      setInternalConfirmDialog({
        isOpen: true,
        title,
        message,
        confirmLabel,
        confirmVariant,
        onConfirm: () => {
          setInternalConfirmDialog(null);
          onConfirmAction();
        },
      });
    }
  };
  const [internalSubTab, setInternalSubTab] = useState<'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating'>('import');

  const subTab = activeSubTab !== undefined ? activeSubTab : internalSubTab;
  const setSubTab = (tab: 'import' | 'dispatch' | 'directory' | 'change_requests' | 'seating') => {
    setInternalSubTab(tab);
    if (onSubTabChange) {
      onSubTabChange(tab);
    }
  };

  // Excel Ingestion states
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [committing, setCommitting] = useState(false);
  const [commitMessage, setCommitMessage] = useState<string | null>(null);
  const [showStagingModal, setShowStagingModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Directory & List states
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [cloakFilter, setCloakFilter] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('');
  const [yearFilter, setYearFilter] = useState(''); // '' means Active Year default, 'all' means all years, or specific year string
  const [availableYears, setAvailableYears] = useState<{ convocation_year: string; is_active?: boolean }[]>([]);

  // Fetch registered convocation years for year filter
  const fetchAvailableYears = async () => {
    try {
      const res = await fetch('/api/admin/active-session');
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setAvailableYears(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch convocation years:', err);
    }
  };

  const [convocationSessionsList, setConvocationSessionsList] = useState<any[]>([]);

  // Fetch registered convocation sessions for session count accuracy
  const fetchConvocationSessions = async () => {
    try {
      const res = await fetch('/api/admin/convocation-sessions');
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setConvocationSessionsList(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch convocation sessions:', err);
    }
  };

  useEffect(() => {
    fetchAvailableYears();
    fetchConvocationSessions();
  }, []);

  const activeConvocationSessions = useMemo(() => {
    if (convocationSessionsList && convocationSessionsList.length > 0) {
      return convocationSessionsList
        .map((cs: any) => Number(cs.session_number))
        .filter((n: number) => !isNaN(n))
        .sort((a, b) => a - b);
    }
    return [1, 2, 3, 4];
  }, [convocationSessionsList]);

  // Procession Onboarding & Filter states
  const [targetProcession, setTargetProcession] = useState<string>('');
  const [targetCategory, setTargetCategory] = useState<string>('other_academic_staff');
  const [processionFilter, setProcessionFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [processionPrefixes, setProcessionPrefixes] = useState<Record<string, string>>({
    chancellor: 'CH-',
    senate: 'SN-',
    academic_staff: 'AC-',
    executive_members: 'EX-',
    academic_support_staff: 'AS-',
    other_staff: 'OT-',
  });


  useEffect(() => {
    const saved = sessionStorage.getItem('staff_procession_prefixes');
    if (saved) {
      try {
        setProcessionPrefixes(JSON.parse(saved));
      } catch (e) {}
    }
    const fetchDBPrefixes = async () => {
      try {
        const res = await fetch('/api/admin/academic-staff/procession-prefixes');
        const json = await res.json();
        if (res.ok && json.success && json.data) {
          setProcessionPrefixes((prev) => ({ ...prev, ...json.data }));
          sessionStorage.setItem('staff_procession_prefixes', JSON.stringify(json.data));
        }
      } catch (err) {
        console.error('Failed to fetch procession prefixes from database:', err);
      }
    };
    fetchDBPrefixes();
  }, []);

  const handlePrefixChange = async (procKey: string, newPrefix: string) => {
    const updated = { ...processionPrefixes, [procKey]: newPrefix };
    setProcessionPrefixes(updated);
    sessionStorage.setItem('staff_procession_prefixes', JSON.stringify(updated));
    try {
      await fetch('/api/admin/academic-staff/procession-prefixes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ procession_key: procKey, prefix: newPrefix }),
      });
    } catch (err) {
      console.error('Failed to save procession prefix to database:', err);
    }
  };

  const renderProcessionBadge = (procKey: string) => {
    const found = PROCESSIONS.find((p) => p.key === procKey);
    const label = found ? found.label : procKey;
    switch (procKey) {
      case 'chancellor':
        return (
          <Badge className="bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/50 font-bold text-[10px]">
            {label}
          </Badge>
        );
      case 'senate':
        return (
          <Badge className="bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-700/50 font-bold text-[10px]">
            {label}
          </Badge>
        );
      case 'executive_members':
        return (
          <Badge className="bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50 font-bold text-[10px]">
            {label}
          </Badge>
        );
      case 'academic_staff':
        return (
          <Badge className="bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700/50 font-bold text-[10px]">
            {label}
          </Badge>
        );
      case 'academic_support_staff':
        return (
          <Badge className="bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-700/50 font-bold text-[10px]">
            {label}
          </Badge>
        );
      case 'other_staff':
      default:
        return (
          <Badge className="bg-slate-500/15 text-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700/50 font-bold text-[10px]">
            {label}
          </Badge>
        );
    }
  };

  // Imported Staff Registry states
  const [selectedImportedStaffIds, setSelectedImportedStaffIds] = useState<string[]>([]);
  const [importedSearchIndex, setImportedSearchIndex] = useState('');
  const [importedFacultyFilter, setImportedFacultyFilter] = useState('');
  const [importedProcessionFilter, setImportedProcessionFilter] = useState('');
  const [visibleImportedCount, setVisibleImportedCount] = useState(100);

  // Combined Email Dispatcher states
  const [dispatchType, setDispatchType] = useState<'portal_access' | 'seat_confirmation' | 'broadcast'>('portal_access');
  const [dispatchSearchQuery, setDispatchSearchQuery] = useState('');
  const [dispatchFacultyFilter, setDispatchFacultyFilter] = useState('');
  const [dispatchProcessionFilter, setDispatchProcessionFilter] = useState('');
  const [dispatchStatusFilter, setDispatchStatusFilter] = useState<'' | 'Sent' | 'Pending'>('');
  const [dispatchResponseFilter, setDispatchResponseFilter] = useState<'' | 'Submitted' | 'Pending'>('');
  const [dispatchSessionFilter, setDispatchSessionFilter] = useState('');
  const [selectedDispatchStaffIds, setSelectedDispatchStaffIds] = useState<string[]>([]);

  // Staff Broadcast states
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');

  // Dynamic Designation Positions states
  const [designationPositions, setDesignationPositions] = useState<string[]>(ALL_STAFF_DESIGNATIONS);
  const [showManageDesignationsModal, setShowManageDesignationsModal] = useState(false);
  const [newPositionInput, setNewPositionInput] = useState('');
  const [savingPosition, setSavingPosition] = useState(false);

  // Dynamic Faculty & Organizational Entity states
  const [showManageFacultiesModal, setShowManageFacultiesModal] = useState(false);
  const [facultyItems, setFacultyItems] = useState<Array<{ id: number | string; name: string }>>([]);
  const [newFacultyInput, setNewFacultyInput] = useState('');
  const [savingFaculty, setSavingFaculty] = useState(false);
  const [loadingFaculties, setLoadingFaculties] = useState(false);

  const fetchFacultiesList = async () => {
    setLoadingFaculties(true);
    try {
      const res = await fetch('/api/admin/faculties');
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setFacultyItems(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch faculties:', err);
    } finally {
      setLoadingFaculties(false);
    }
  };

  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFacultyInput.trim();
    if (!name) return;

    if (facultyItems.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      triggerAlert(false, `Faculty / Entity '${name}' already exists.`);
      return;
    }

    setSavingFaculty(true);
    try {
      const res = await fetch('/api/admin/faculties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const json = await res.json();
      if (json.success) {
        triggerAlert(true, `Faculty / Entity '${name}' added successfully.`);
        setNewFacultyInput('');
        fetchFacultiesList();
        onFacultiesReload?.();
      } else {
        triggerAlert(false, json.error || 'Failed to add faculty / entity.');
      }
    } catch (err: any) {
      triggerAlert(false, err.message || 'Error adding faculty / entity.');
    } finally {
      setSavingFaculty(false);
    }
  };

  const handleRemoveFaculty = (facId: number | string, facName: string) => {
    showConfirm(
      'Confirm Faculty / Entity Removal',
      `Are you sure you want to remove '${facName}'? This action cannot be undone if no active records are linked to it.`,
      async () => {
        try {
          const res = await fetch(`/api/admin/faculties?id=${facId}`, {
            method: 'DELETE',
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, `Faculty / Entity '${facName}' removed successfully.`);
            fetchFacultiesList();
            onFacultiesReload?.();
          } else {
            triggerAlert(false, json.error || 'Failed to remove faculty / entity.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Error removing faculty / entity.');
        }
      },
      'Remove Entity',
      'danger'
    );
  };

  // Manual add & edit staff states
  const [showManualAddModal, setShowManualAddModal] = useState(false);
  const [submittingManualStaff, setSubmittingManualStaff] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [savingEditStaff, setSavingEditStaff] = useState(false);
  const [manualStaffData, setManualStaffData] = useState({
    name: '',
    upf_no: '',
    nic_no: '',
    email: '',
    designation: '',
    appointment_date: '',
    faculty: '',
    contact_no: '',
    procession: 'academic_staff',
    staff_category: 'other_academic_staff',
    seating_location: 'stage',
  });

  // Magic links dispatch states
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [dispatchingLinks, setDispatchingLinks] = useState(false);
  const [dispatchLinkMessage, setDispatchLinkMessage] = useState<string | null>(null);
  const [dispatchLinkError, setDispatchLinkError] = useState<string | null>(null);

  // Change request review states
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null);
  const [rejectionModalStaff, setRejectionModalStaff] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);

  // Seating order states
  const [selectedSeatingSession, setSelectedSeatingSession] = useState<number>(1);
  const [seatingStaffList, setSeatingStaffList] = useState<any[]>([]);
  const [procSearchQueries, setProcSearchQueries] = useState<Record<string, string>>({});
  const [savingSeating, setSavingSeating] = useState(false);
  const [draggedSeatingStaff, setDraggedSeatingStaff] = useState<{ procKey: string; subIdx: number } | null>(null);

  const handleStaffDragStart = (e: React.DragEvent, procKey: string, subIdx: number) => {
    setDraggedSeatingStaff({ procKey, subIdx });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleStaffDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleStaffDragEnd = () => {
    setDraggedSeatingStaff(null);
  };

  const handleStaffDrop = (e: React.DragEvent, procKey: string, targetSubIdx: number) => {
    e.preventDefault();
    if (!draggedSeatingStaff || draggedSeatingStaff.procKey !== procKey) return;
    const fromSubIdx = draggedSeatingStaff.subIdx;
    if (fromSubIdx === targetSubIdx) return;

    const members = seatingStaffList.filter((s) => (s.procession || 'academic_staff') === procKey);
    const fromStaffId = members[fromSubIdx]?.id;
    const toStaffId = members[targetSubIdx]?.id;
    if (!fromStaffId || !toStaffId) return;

    const globalIdxA = seatingStaffList.findIndex((s) => s.id === fromStaffId);
    const globalIdxB = seatingStaffList.findIndex((s) => s.id === toStaffId);
    if (globalIdxA === -1 || globalIdxB === -1) return;

    const newItems = [...seatingStaffList];
    const [movedItem] = newItems.splice(globalIdxA, 1);
    newItems.splice(globalIdxB, 0, movedItem);
    setSeatingStaffList(newItems);
    setDraggedSeatingStaff(null);
  };
  const [editingSeatingMember, setEditingSeatingMember] = useState<any | null>(null);
  const [seatingMemberDesignation, setSeatingMemberDesignation] = useState<string>('');
  const [seatingMemberApptDate, setSeatingMemberApptDate] = useState<string>('');
  const [seatingMemberCloak, setSeatingMemberCloak] = useState<string>('None');
  const [savingSeatingMember, setSavingSeatingMember] = useState<boolean>(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [seatingMessage, setSeatingMessage] = useState<string | null>(null);
  const [seatingError, setSeatingError] = useState<string | null>(null);
  const [dispatchEmailMessage, setDispatchEmailMessage] = useState<string | null>(null);
  const [reviewingAction, setReviewingAction] = useState(false);
  const [dispatchingEmails, setDispatchingEmails] = useState(false);

  // Staff Audit Center States & Handlers
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [auditStatusFilter, setAuditStatusFilter] = useState('');
  const [auditResponseFilter, setAuditResponseFilter] = useState('');
  const [auditEmailFilter, setAuditEmailFilter] = useState('');
  const [auditProcessionFilter, setAuditProcessionFilter] = useState('');
  const [auditFacultyFilter, setAuditFacultyFilter] = useState('');
  const [auditAttendanceFilter, setAuditAttendanceFilter] = useState('');
  const [auditCloakFilter, setAuditCloakFilter] = useState('');
  const [auditSessionFilter, setAuditSessionFilter] = useState('');
  const [selectedAuditStaffId, setSelectedAuditStaffId] = useState<string | null>(null);
  const [editingAuditStaff, setEditingAuditStaff] = useState<any | null>(null);
  const [savingAuditEdit, setSavingAuditEdit] = useState(false);
  const [editingFieldModal, setEditingFieldModal] = useState<{
    fieldKey: string;
    fieldLabel: string;
    value: any;
  } | null>(null);

  // Sync selected audit staff detail view when staffList changes
  useEffect(() => {
    if (selectedAuditStaffId) {
      const updated = staffList.find((s) => s.id === selectedAuditStaffId);
      if (updated) {
        setEditingAuditStaff(updated);
      }
    } else if (staffList.length > 0 && subTab === 'change_requests') {
      setSelectedAuditStaffId(staffList[0].id);
      setEditingAuditStaff(staffList[0]);
    }
  }, [staffList, selectedAuditStaffId, subTab]);

  const PROCESSION_HIERARCHY: Record<string, number> = {
    chancellor: 1,
    senate: 2,
    academic_staff: 3,
    executive_members: 4,
    academic_support_staff: 5,
    other_staff: 6,
  };

  const filteredAuditStaff = useMemo(() => {
    const list = staffList.filter((s) => {
      // Requirement: Staff records should ONLY be present in Staff Audit Center once AFTER portal access emails have been dispatched to them
      if (!s.email_sent) return false;

      if (auditSearchQuery) {
        const q = auditSearchQuery.toLowerCase().trim();
        const matchName = (s.name || '').toLowerCase().includes(q);
        const matchUpf = (s.upf_no || '').toLowerCase().includes(q);
        const matchNic = (s.nic_no || '').toLowerCase().includes(q);
        const matchEmail = (s.email || '').toLowerCase().includes(q);
        const matchDesig = (s.designation || '').toLowerCase().includes(q);
        if (!matchName && !matchUpf && !matchNic && !matchEmail && !matchDesig) return false;
      }
      if (auditStatusFilter) {
        const st = s.change_request_status || 'None';
        const isSubmitted = !!(s.response_submitted || s.submitted_at);
        if (auditStatusFilter === 'Pending') {
          if (st !== 'Pending' && !isSubmitted) return false;
          if (st === 'Approved' || st === 'Rejected') return false;
        } else if (auditStatusFilter === 'Approved') {
          if (st !== 'Approved') return false;
        } else if (auditStatusFilter === 'Rejected') {
          if (st !== 'Rejected') return false;
        }
      }
      if (auditResponseFilter) {
        const isSubmitted = !!(s.response_submitted || s.submitted_at);
        if (auditResponseFilter === 'submitted' && !isSubmitted) return false;
        if (auditResponseFilter === 'pending' && isSubmitted) return false;
      }
      if (auditEmailFilter) {
        if (auditEmailFilter === 'dispatched' && !s.email_sent) return false;
        if (auditEmailFilter === 'not_dispatched' && s.email_sent) return false;
      }
      if (auditAttendanceFilter) {
        if (auditAttendanceFilter === 'attending' && s.attending_convocation !== true) return false;
        if (auditAttendanceFilter === 'not_attending' && s.attending_convocation !== false) return false;
        if (auditAttendanceFilter === 'unspecified' && s.attending_convocation !== null && s.attending_convocation !== undefined) return false;
      }
      if (auditCloakFilter && (s.eligible_cloak || 'None') !== auditCloakFilter) return false;
      if (auditSessionFilter) {
        if (s.procession !== 'chancellor') {
          const sessNum = Number(auditSessionFilter);
          const prefList = (s.preferred_sessions || []).map((x: any) => Number(x));
          const allocSess = Number(s.session_number);
          if (!prefList.includes(sessNum) && allocSess !== sessNum) return false;
        }
      }
      if (auditProcessionFilter && (s.procession || 'academic_staff') !== auditProcessionFilter) return false;
      if (auditFacultyFilter && s.faculty !== auditFacultyFilter) return false;
      return true;
    });

    return list.sort((a, b) => {
      // 1. Status & Response Tier Rank:
      // Tier 0: Submitted responses pending approval (response_submitted && change_request_status !== 'Approved')
      // Tier 1: Pending responses (!response_submitted && change_request_status !== 'Approved')
      // Tier 2: Submitted and approved members (change_request_status === 'Approved')
      const aApproved = a.change_request_status === 'Approved';
      const bApproved = b.change_request_status === 'Approved';
      const aSubmitted = !!(a.response_submitted || a.submitted_at);
      const bSubmitted = !!(b.response_submitted || b.submitted_at);

      const getTier = (approved: boolean, submitted: boolean) => {
        if (approved) return 2;
        if (submitted) return 0;
        return 1;
      };

      const aTier = getTier(aApproved, aSubmitted);
      const bTier = getTier(bApproved, bSubmitted);

      if (aTier !== bTier) {
        return aTier - bTier;
      }

      // 2. Procession Order Rank: starting from Chancellor's Procession
      const aProcRank = PROCESSION_HIERARCHY[a.procession || 'academic_staff'] || 99;
      const bProcRank = PROCESSION_HIERARCHY[b.procession || 'academic_staff'] || 99;
      if (aProcRank !== bProcRank) {
        return aProcRank - bProcRank;
      }

      // 3. Name alphabetical tie-breaker
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [staffList, auditSearchQuery, auditStatusFilter, auditResponseFilter, auditEmailFilter, auditProcessionFilter, auditFacultyFilter, auditAttendanceFilter, auditCloakFilter, auditSessionFilter]);

  const auditSubmittedCount = useMemo(() => {
    return filteredAuditStaff.filter((s) => s.response_submitted || s.submitted_at).length;
  }, [filteredAuditStaff]);

  const auditApprovedCount = useMemo(() => {
    return filteredAuditStaff.filter((s) => s.change_request_status === 'Approved').length;
  }, [filteredAuditStaff]);

  // Keyboard Navigation for Candidate List in Staff Audit Center
  useEffect(() => {
    if (subTab !== 'change_requests' || filteredAuditStaff.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      e.preventDefault();

      const currentIndex = filteredAuditStaff.findIndex(
        (st) => st.id === selectedAuditStaffId
      );

      let nextIndex = currentIndex;
      if (e.key === 'ArrowUp') {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : filteredAuditStaff.length - 1;
      } else if (e.key === 'ArrowDown') {
        nextIndex = currentIndex < filteredAuditStaff.length - 1 ? currentIndex + 1 : 0;
      }

      if (nextIndex !== -1 && filteredAuditStaff[nextIndex]) {
        const nextStaff = filteredAuditStaff[nextIndex];
        setSelectedAuditStaffId(nextStaff.id);
        setEditingAuditStaff({ ...nextStaff });
        setTimeout(() => {
          const element = document.getElementById(`staff-audit-item-${nextStaff.id}`);
          if (element) {
            element.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }, 50);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [subTab, filteredAuditStaff, selectedAuditStaffId]);

  const handleSaveSingleAuditField = (fieldKey: string, fieldLabel: string, newValue: any) => {
    if (!editingAuditStaff) return;

    let displayVal = String(newValue ?? '-');
    let updatedStaff: any = {
      ...editingAuditStaff,
      [fieldKey]: newValue,
    };

    if (fieldKey === 'session_allocations' || fieldKey === 'preferred_sessions') {
      if (typeof newValue === 'object' && newValue !== null && 'preferred_sessions' in newValue) {
        updatedStaff = {
          ...editingAuditStaff,
          preferred_sessions: newValue.preferred_sessions,
          session_seating: newValue.session_seating,
          procession: newValue.procession || editingAuditStaff.procession,
        };
        displayVal = Array.isArray(newValue.preferred_sessions) && newValue.preferred_sessions.length > 0
          ? newValue.preferred_sessions.map((s: any) => {
              const procKey = newValue.session_seating?.[String(s)]?.procession || newValue.procession;
              const procObj = PROCESSIONS.find(p => p.key === procKey);
              return `Session ${s} (${procObj ? procObj.label : procKey})`;
            }).join(', ')
          : 'None';
      } else if (Array.isArray(newValue)) {
        displayVal = newValue.length > 0 ? newValue.map((s: any) => `Session ${s}`).join(', ') : 'None';
      }
    } else if (fieldKey === 'appointment_date' && newValue) {
      displayVal = formatDateDDMMYYYY(newValue);
    } else if (fieldKey === 'attending_convocation') {
      displayVal = newValue === true ? 'Attending Convocation' : newValue === false ? 'Not Attending Convocation' : 'Unspecified';
    }

    showConfirm(
      `Confirm ${fieldLabel} Update`,
      `Are you sure you want to update ${fieldLabel} to "${displayVal}" for ${editingAuditStaff.name} (UPF: ${editingAuditStaff.upf_no})?`,
      async () => {
        setSavingAuditEdit(true);
        try {
          const res = await fetch('/api/admin/academic-staff/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedStaff),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, `${fieldLabel} updated successfully.`);
            setEditingAuditStaff(updatedStaff);
            setEditingFieldModal(null);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || `Failed to update ${fieldLabel}.`);
          }
        } catch (err: any) {
          triggerAlert(false, err.message || `Error updating ${fieldLabel}.`);
        } finally {
          setSavingAuditEdit(false);
        }
      },
      'Save Change',
      'primary'
    );
  };

  // Email Quota state & fetcher
  const [emailsSentCount, setEmailsSentCount] = useState<number>(0);

  const fetchDesignationPositions = async () => {
    try {
      const res = await fetch('/api/admin/academic-staff/designations');
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setDesignationPositions(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch designation positions:', err);
    }
  };

  useEffect(() => {
    fetchDesignationPositions();
  }, []);

  const handleAddDesignationPosition = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPositionInput.trim();
    if (!trimmed) return;
    setSavingPosition(true);
    try {
      const res = await fetch('/api/admin/academic-staff/designations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', position: trimmed }),
      });
      const json = await res.json();
      if (json.success) {
        setDesignationPositions(json.data);
        setNewPositionInput('');
        triggerAlert(true, `Added "${trimmed}" to designation dropdown list.`);
      } else {
        triggerAlert(false, json.error || 'Failed to add designation position.');
      }
    } catch (err: any) {
      triggerAlert(false, err.message || 'Error adding designation position.');
    } finally {
      setSavingPosition(false);
    }
  };

  const handleRemoveDesignationPosition = async (posToRemove: string) => {
    showConfirm(
      'Remove Designation Position',
      `Are you sure you want to remove "${posToRemove}" from the master designation dropdown list? Existing staff records with this designation will be preserved.`,
      async () => {
        setSavingPosition(true);
        try {
          const res = await fetch('/api/admin/academic-staff/designations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'remove', position: posToRemove }),
          });
          const json = await res.json();
          if (json.success) {
            setDesignationPositions(json.data);
            triggerAlert(true, `Removed "${posToRemove}" from designation dropdown list.`);
          } else {
            triggerAlert(false, json.error || 'Failed to remove position.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Error removing position.');
        } finally {
          setSavingPosition(false);
        }
      }
    );
  };

  const loadEmailsSentCount = async () => {
    try {
      const res = await fetch('/api/admin/emails-count');
      const json = await res.json();
      if (res.ok && json.success) {
        setEmailsSentCount(json.count);
      }
    } catch (err) {
      console.error('Failed to fetch emails sent count:', err);
    }
  };

  useEffect(() => {
    loadEmailsSentCount();
    // Periodic real-time background sync for academic staff quota, status badges and list data
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      loadEmailsSentCount();
      if (subTab === 'directory' || subTab === 'dispatch') {
        fetchStaffList(true);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [subTab]);

  // Manual Add Staff states
  const [manualStaffError, setManualStaffError] = useState<string | null>(null);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const filtersRef = useRef({
    searchQuery: debouncedSearchQuery,
    facultyFilter,
    statusFilter,
    sessionFilter,
    cloakFilter,
    yearFilter,
    processionFilter,
    categoryFilter,
  });

  useEffect(() => {
    filtersRef.current = {
      searchQuery: debouncedSearchQuery,
      facultyFilter,
      statusFilter,
      sessionFilter,
      cloakFilter,
      yearFilter,
      processionFilter,
      categoryFilter,
    };
  }, [debouncedSearchQuery, facultyFilter, statusFilter, sessionFilter, cloakFilter, yearFilter, processionFilter, categoryFilter]);

  // Fetch staff list
  const fetchStaffList = async (isBackground = false) => {
    try {
      if (!isBackground) setLoadingList(true);
      const curFilters = isBackground ? filtersRef.current : {
        yearFilter,
        categoryFilter,
      };

      const params = new URLSearchParams();
      if (curFilters.yearFilter && curFilters.yearFilter !== 'all') params.append('convocation_year', curFilters.yearFilter);
      if (curFilters.categoryFilter) params.append('category', curFilters.categoryFilter);

      const res = await fetch(`/api/admin/academic-staff/list?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setStaffList((prev: any[]) => {
          if (JSON.stringify(prev) === JSON.stringify(json.data || [])) return prev;
          return json.data || [];
        });
      }
    } catch (err) {
      console.error('Failed to fetch staff list:', err);
    } finally {
      if (!isBackground) setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchStaffList();
  }, [yearFilter, categoryFilter]);

  const filteredDirectoryStaff = React.useMemo(() => {
    return staffList.filter((s) => {
      if (facultyFilter && s.faculty !== facultyFilter) return false;
      if (processionFilter && (s.procession || 'academic_staff') !== processionFilter) return false;
      if (statusFilter && s.change_request_status !== statusFilter) return false;
      if (sessionFilter) {
        const sessNum = Number(sessionFilter);
        const isChancellor = (s.procession || 'academic_staff') === 'chancellor';
        const preferred = Array.isArray(s.preferred_sessions) && s.preferred_sessions.length > 0
          ? s.preferred_sessions.map(Number)
          : isChancellor
          ? activeConvocationSessions
          : s.session_number ? [Number(s.session_number)] : [];
        if (!preferred.includes(sessNum)) return false;
      }
      if (cloakFilter && (s.eligible_cloak || 'None') !== cloakFilter) return false;
      if (yearFilter && yearFilter !== 'all' && s.convocation_year !== yearFilter) return false;
      if (attendanceFilter) {
        const isChancellor = (s.procession || 'academic_staff') === 'chancellor';
        if (attendanceFilter === 'attending') {
          if (isChancellor) {
            if (s.attending_convocation === false) return false;
          } else {
            if (s.attending_convocation !== true) return false;
          }
        } else if (attendanceFilter === 'not_attending') {
          if (s.attending_convocation !== false) return false;
        } else if (attendanceFilter === 'unspecified') {
          if (isChancellor) return false;
          if (s.attending_convocation !== null && s.attending_convocation !== undefined) return false;
        }
      }

      if (debouncedSearchQuery) {
        const q = debouncedSearchQuery.toLowerCase().trim();
        const matchName = (s.name || '').toLowerCase().includes(q);
        const matchUpf = (s.upf_no || '').toLowerCase().includes(q);
        const matchNic = (s.nic_no || '').toLowerCase().includes(q);
        const matchEmail = (s.email || '').toLowerCase().includes(q);
        const matchDesig = (s.designation || '').toLowerCase().includes(q);
        if (!matchName && !matchUpf && !matchNic && !matchEmail && !matchDesig) return false;
      }
      return true;
    });
  }, [staffList, debouncedSearchQuery, facultyFilter, processionFilter, statusFilter, sessionFilter, cloakFilter, yearFilter, attendanceFilter, activeConvocationSessions]);

  // Sync seating list when seating session or staff list changes
  useEffect(() => {
    const filtered = staffList.filter((s) => {
      // Mandatory Approval Gate: Staff members must be explicitly approved in Audit Center before entering seating allocation
      if (s.change_request_status !== 'Approved') return false;

      const excluded = (s.excluded_sessions || []).map((x: any) => Number(x));
      if (excluded.includes(Number(selectedSeatingSession))) return false;

      const proc = s.session_seating?.[String(selectedSeatingSession)]?.procession || s.procession || 'academic_staff';
      const isChancellor = proc === 'chancellor';

      const preferred: number[] = Array.isArray(s.preferred_sessions) && s.preferred_sessions.length > 0
        ? s.preferred_sessions.map(Number)
        : isChancellor
        ? activeConvocationSessions
        : s.session_number
        ? [Number(s.session_number)]
        : [];

      return preferred.includes(Number(selectedSeatingSession));
    });
    // Sort by seat_number if assigned for selectedSeatingSession, else by name
    filtered.sort((a, b) => {
      const seatA = a.session_seating?.[String(selectedSeatingSession)]?.seat_number ?? (Number(a.session_number) === Number(selectedSeatingSession) ? a.seat_number : null);
      const seatB = b.session_seating?.[String(selectedSeatingSession)]?.seat_number ?? (Number(b.session_number) === Number(selectedSeatingSession) ? b.seat_number : null);
      if (seatA && seatB) return seatA - seatB;
      if (seatA) return -1;
      if (seatB) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
    setSeatingStaffList(filtered);
  }, [selectedSeatingSession, staffList, activeConvocationSessions]);

  const handleClearStaging = () => {
    if (parsedRows.length > 0 || excelFile) {
      showConfirm(
        'Clear Staged Import Data',
        'Are you sure you want to discard the uploaded file and clear all uncommitted staging data?',
        () => {
          setExcelFile(null);
          setParsedRows([]);
          setValidationResult(null);
          setCommitMessage(null);
          setShowStagingModal(false);
          const inputEl = document.getElementById('staff-excel-input') as HTMLInputElement;
          if (inputEl) inputEl.value = '';
        },
        'Clear Staging',
        'danger'
      );
    } else {
      setExcelFile(null);
      setParsedRows([]);
      setValidationResult(null);
      setCommitMessage(null);
      setShowStagingModal(false);
      const inputEl = document.getElementById('staff-excel-input') as HTMLInputElement;
      if (inputEl) inputEl.value = '';
    }
  };

  const processAndValidateStaffFile = (file: File) => {
    setExcelFile(file);
    setCommitMessage(null);
    setValidationResult(null);
    setValidating(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' });
        setParsedRows(data);

        // Call validation API automatically
        const res = await fetch('/api/admin/academic-staff/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rows: data }),
        });
        const json = await res.json();
        if (json.success) {
          setValidationResult(json);
          setShowStagingModal(true); // Automatically open preview pop-up modal
          triggerAlert(
            true,
            `Excel parsed. ${json.results.length} staff rows loaded into validation staging preview.`
          );
        } else {
          triggerAlert(false, json.error || 'Failed parsing staff bulk upload.');
        }
      } catch (err: any) {
        triggerAlert(false, err.message || 'Failed to parse Excel file.');
      } finally {
        setValidating(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  // Handle Excel File upload and parse
  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processAndValidateStaffFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!targetProcession) return;
    setIsDragging(true);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!targetProcession) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!targetProcession) {
      triggerAlert(false, 'Please select a procession from the dropdown before uploading a file.');
      return;
    }
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.match(/\.(xlsx|xls|csv)$/i)) {
        processAndValidateStaffFile(file);
      } else {
        triggerAlert(false, 'Please upload a valid Excel or CSV file (.xlsx, .xls, .csv).');
      }
    }
  };

  // Commit valid batch to DB
  const handleCommitBatch = () => {
    if (!validationResult || !validationResult.results) return;
    const validRows = validationResult.results.filter((r: any) => r.isValid).map((r: any) => r.data);

    if (validRows.length === 0) {
      triggerAlert(false, 'No valid rows available to commit.');
      return;
    }

    showConfirm(
      'Confirm Staff Batch Ingestion',
      `Are you sure you want to commit ${validRows.length} valid academic staff member record(s) into the system database? Profiles will be registered and system audit logs generated.`,
      async () => {
        setCommitting(true);
        setCommitMessage(null);
        try {
          const res = await fetch('/api/admin/academic-staff/ingest/commit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              rows: validRows,
              default_procession: targetProcession,
              default_staff_category: targetCategory,
            }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || 'Staff records committed successfully.');
            setCommitMessage(json.message);
            setParsedRows([]);
            setValidationResult(null);
            setExcelFile(null);
            setShowStagingModal(false);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Commit failed.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Commit error.');
        } finally {
          setCommitting(false);
        }
      },
      'Commit & Save Records',
      'primary'
    );
  };

  const renderStaffStagingGrid = (isModal: boolean) => {
    if (!validationResult || !validationResult.results) return null;
    const isValidBatch = validationResult.isValidBatch;

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Staging Data Validation Grid
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Cell highlights indicate structural or reference mismatches.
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
              disabled={committing}
              className="border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/10 text-red-650 dark:text-red-400 rounded-xl text-xs font-bold h-9 px-4 flex items-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              Clear Staging
            </Button>
            <Button
              onClick={handleCommitBatch}
              disabled={committing || !isValidBatch}
              className={`font-bold h-9 text-xs rounded-xl px-4 flex items-center gap-1.5 transition ${
                isValidBatch
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800"
              }`}
            >
              {committing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Commit Validated Registry
            </Button>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-x-auto overflow-y-auto max-h-[400px]">
          <Table className="text-[11px] whitespace-nowrap min-w-[1000px]">
            <TableHeader className="bg-slate-100 dark:bg-slate-950/70 sticky top-0 z-10">
              <TableRow className="border-b border-slate-200 dark:border-slate-900">
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2 w-12">
                  Row
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Full Name
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  UPF No
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  NIC No
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Email Address
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Designation
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Faculty / Entity
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Appointment Date / Last Promotion Date
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Contact Phone
                </TableHead>
                <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-3 py-2">
                  Validation Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {validationResult.results.map((r: any) => {
                const isRowValid = r.isValid;
                const errs = r.errors || {};

                return (
                  <TableRow
                    key={r.rowNumber}
                    className={`border-b border-slate-100 dark:border-slate-900/60 font-medium ${
                      !isRowValid
                        ? "bg-red-50/50 dark:bg-red-950/20 text-red-900 dark:text-red-200"
                        : "hover:bg-slate-50/80 dark:hover:bg-slate-900/40 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <TableCell className="px-3 py-2 font-bold text-slate-500">
                      {r.rowNumber}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 ${
                        errs.name ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.name || "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 font-mono ${
                        errs.upf_no ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.upf_no || "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 font-mono ${
                        errs.nic_no ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.nic_no || "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 ${
                        errs.email ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.email || "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 ${
                        errs.designation ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.designation || "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 ${
                        errs.faculty ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.faculty || "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 ${
                        errs.appointment_date ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.appointment_date ? formatDateDDMMYYYY(r.data.appointment_date) : "-"}
                    </TableCell>
                    <TableCell
                      className={`px-3 py-2 font-mono ${
                        errs.contact_no ? "bg-red-100 dark:bg-red-900/40 font-bold text-red-700 dark:text-red-300" : ""
                      }`}
                    >
                      {r.data.contact_no || "-"}
                    </TableCell>
                    <TableCell className="px-3 py-2">
                      {isRowValid ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                          Valid
                        </span>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          {Object.entries(errs).map(([field, err]) => (
                            <span key={field} className="text-[10px] text-red-600 dark:text-red-400 font-bold">
                              • {field}: {String(err)}
                            </span>
                          ))}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  // Toggle selection for magic links
  const toggleSelectStaff = (id: string) => {
    if (selectedStaffIds.includes(id)) {
      setSelectedStaffIds(selectedStaffIds.filter((item) => item !== id));
    } else {
      setSelectedStaffIds([...selectedStaffIds, id]);
    }
  };

  const toggleSelectAllStaff = () => {
    if (selectedStaffIds.length === staffList.length) {
      setSelectedStaffIds([]);
    } else {
      setSelectedStaffIds(staffList.map((s) => s.id));
    }
  };

  // Dispatch Magic Links
  const handleDispatchMagicLinks = (sendAllUnsent = false) => {
    const count = sendAllUnsent
      ? (staffList.filter((s) => !s.email_sent).length || staffList.length)
      : selectedStaffIds.length;

    if (count === 0) return;

    showConfirm(
      'Check Email Template Reminder',
      `You are about to dispatch ${count} Portal Access email(s). Please verify that you have checked the email contents and made any necessary changes to the corresponding email template first. Do you want to proceed?`,
      async () => {
        setDispatchingLinks(true);
        setDispatchLinkMessage(null);
        try {
          const res = await fetch('/api/admin/academic-staff/send-magic-links', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              staffIds: sendAllUnsent ? [] : selectedStaffIds,
              sendAllUnsent,
              convocation_year: yearFilter,
            }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || 'Magic links dispatched successfully.');
            setDispatchLinkMessage(json.message);
            setSelectedStaffIds([]);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Dispatch failed.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Dispatch error.');
        } finally {
          setDispatchingLinks(false);
        }
      },
      'Dispatch Emails',
      'primary'
    );
  };

  // Review Change Request (Approve / Reject / Revoke)
  const handleReviewChange = (staffId: string, action: 'approve' | 'reject' | 'revoke', rejectionMsg?: string) => {
    const executeReview = async () => {
      setReviewingAction(true);
      setReviewMessage(null);
      setReviewError(null);
      try {
        const res = await fetch('/api/admin/academic-staff/review-change', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            staffId,
            action,
            rejectionReason: rejectionMsg,
          }),
        });
        const json = await res.json();
        if (json.success) {
          triggerAlert(true, json.message || 'Change request reviewed successfully.');
          setReviewMessage(json.message);
          setRejectionModalStaff(null);
          setRejectionReason('');
          fetchStaffList();
        } else {
          triggerAlert(false, json.error || 'Action failed.');
          setReviewError(json.error || 'Action failed.');
        }
      } catch (err: any) {
        triggerAlert(false, err.message || 'Review error.');
        setReviewError(err.message);
      } finally {
        setReviewingAction(false);
      }
    };

    if (action === 'approve') {
      showConfirm(
        'Approve Member',
        `Are you sure you want to approve ${editingAuditStaff?.name || 'this staff member'}? Their profile details will be confirmed for seating allocation.`,
        executeReview,
        'Approve Member',
        'primary'
      );
    } else if (action === 'revoke') {
      showConfirm(
        'Revoke Approval',
        `Are you sure you want to revoke approval for ${editingAuditStaff?.name || 'this staff member'} (UPF: ${editingAuditStaff?.upf_no})? Their status will revert back to Pending Approval.`,
        executeReview,
        'Revoke Approval',
        'danger'
      );
    } else {
      executeReview();
    }
  };

  // Move seating item up/down
  const moveSeatingItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...seatingStaffList];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    setSeatingStaffList(newItems);
  };

  // Save Seating Member Details (Designation, Appointment Date / Last Promotion Date, Eligible Cloak) with Confirmation & Audit Log
  const handleSaveSeatingMemberEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSeatingMember) return;

    const designationVal = seatingMemberDesignation.trim();
    const apptDateVal = seatingMemberApptDate.trim();
    const cloakVal = seatingMemberCloak.trim();

    if (!designationVal) {
      triggerAlert(false, 'Designation cannot be empty.');
      return;
    }
    if (!apptDateVal) {
      triggerAlert(false, 'Appointment date / last promotion date cannot be empty.');
      return;
    }

    const oldApptFormatted = editingSeatingMember.appointment_date
      ? new Date(editingSeatingMember.appointment_date).toISOString().split('T')[0]
      : '-';

    showConfirm(
      'Confirm Staff Member Change & Audit Log',
      `Are you sure you want to commit the following changes for ${editingSeatingMember.name} (UPF: ${editingSeatingMember.upf_no})?`,
        
      async () => {
        setSavingSeatingMember(true);
        try {
          const res = await fetch('/api/admin/academic-staff/seating/update-member', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: editingSeatingMember.id,
              designation: designationVal,
              appointment_date: apptDateVal,
              eligible_cloak: cloakVal,
            }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || 'Academic staff member details updated successfully.');
            
            // Immediately update local states for instant feedback
            setSeatingStaffList((prev) =>
              prev.map((s) =>
                s.id === editingSeatingMember.id
                  ? {
                      ...s,
                      designation: designationVal,
                      appointment_date: apptDateVal,
                      eligible_cloak: cloakVal,
                    }
                  : s
              )
            );
            setStaffList((prev) =>
              prev.map((s) =>
                s.id === editingSeatingMember.id
                  ? {
                      ...s,
                      designation: designationVal,
                      appointment_date: apptDateVal,
                      eligible_cloak: cloakVal,
                    }
                  : s
              )
            );

            setEditingSeatingMember(null);
          } else {
            triggerAlert(false, json.error || 'Failed to update staff details.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Error updating staff details.');
        } finally {
          setSavingSeatingMember(false);
        }
      },
      'Commit & Save Details',
      'primary'
    );
  };

  // Save Seating Order with mandatory Confirmation
  const handleSaveSeating = () => {
    if (seatingStaffList.length === 0) return;

    showConfirm(
      'Confirm Seating Order Save & Audit Log',
      `Are you sure you want to commit the seat allocations (Seat #1 to #${seatingStaffList.length}) for Session ${selectedSeatingSession}? This will update official seating ranks and record a system audit log.`,
      async () => {
        setSavingSeating(true);
        setSeatingMessage(null);
        setSeatingError(null);
        try {
          const res = await fetch('/api/admin/academic-staff/seating', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionNumber: selectedSeatingSession,
              orderedStaffIds: seatingStaffList.map((s) => ({ id: s.id, seating_location: s.seating_location })),
            }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || 'Seating order saved successfully.');
            setSeatingMessage(json.message);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Failed to save seating.');
            setSeatingError(json.error || 'Failed to save seating.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Seating error.');
          setSeatingError(err.message);
        } finally {
          setSavingSeating(false);
        }
      },
      'Commit & Save Order',
      'primary'
    );
  };

  // Batch Dispatch Seat Confirmation Emails
  const handleDispatchSeatEmails = (sendAllSession = false) => {
    const count = sendAllSession
      ? (seatingStaffList.filter((s) => s.seat_number !== null).length || seatingStaffList.length)
      : 1;

    showConfirm(
      'Check Email Template Reminder',
      `You are about to dispatch ${count} Seat Confirmation email(s). Please verify that you have checked the email contents and made any necessary changes to the corresponding email template first. Do you want to proceed?`,
      async () => {
        setDispatchingEmails(true);
        setDispatchEmailMessage(null);
        try {
          const res = await fetch('/api/admin/academic-staff/dispatch-emails', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionNumber: selectedSeatingSession,
              sendAllSession,
            }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || 'Confirmation emails dispatched successfully.');
            setDispatchEmailMessage(json.message);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Failed to dispatch confirmation emails.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Dispatch error.');
        } finally {
          setDispatchingEmails(false);
        }
      },
      'Dispatch Emails',
      'primary'
    );
  };

  const pendingRequests = React.useMemo(() => {
    return staffList
      .filter((s) => s.change_request_status === 'Pending')
      .sort((a, b) => {
        const hasCorrA = !!(a.requested_designation || a.requested_appointment_date || a.proof_document_path);
        const hasCorrB = !!(b.requested_designation || b.requested_appointment_date || b.proof_document_path);
        if (hasCorrA && !hasCorrB) return -1;
        if (!hasCorrA && hasCorrB) return 1;
        const dateA = a.submitted_at ? new Date(a.submitted_at).getTime() : 0;
        const dateB = b.submitted_at ? new Date(b.submitted_at).getTime() : 0;
        return dateB - dateA;
      });
  }, [staffList]);

  const pendingPortalAccessCount = React.useMemo(
    () => staffList.filter((s) => !s.email_sent).length,
    [staffList]
  );
  const pendingSeatConfirmationCount = React.useMemo(
    () => staffList.filter((s) => s.session_number !== null && !s.confirmation_email_sent).length,
    [staffList]
  );

  const visibleDispatchStaff = React.useMemo(() => {
    let list = staffList;
    if (dispatchType === 'seat_confirmation') {
      list = list.filter((s) => s.session_number !== null);
    }
    const filtered = list.filter((s) => {
      if (dispatchFacultyFilter && s.faculty !== dispatchFacultyFilter) return false;
      if (dispatchProcessionFilter && (s.procession || 'academic_staff') !== dispatchProcessionFilter) return false;
      if (dispatchSessionFilter && String(s.session_number) !== dispatchSessionFilter) return false;
      if (dispatchSearchQuery) {
        const q = dispatchSearchQuery.toLowerCase().trim();
        const matchName = (s.name || '').toLowerCase().includes(q);
        const matchUpf = (s.upf_no || '').toLowerCase().includes(q);
        const matchNic = (s.nic_no || '').toLowerCase().includes(q);
        const matchEmail = (s.email || '').toLowerCase().includes(q);
        if (!matchName && !matchUpf && !matchNic && !matchEmail) return false;
      }
      const isSent = dispatchType === 'portal_access' ? s.email_sent : s.confirmation_email_sent;
      if (dispatchStatusFilter && (dispatchStatusFilter === 'Sent' ? !isSent : isSent)) return false;
      if (dispatchResponseFilter) {
        const isSubmitted = !!(s.response_submitted || s.submitted_at);
        if (dispatchResponseFilter === 'Submitted' && !isSubmitted) return false;
        if (dispatchResponseFilter === 'Pending' && isSubmitted) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      const isSentA = dispatchType === 'portal_access' ? (a.email_sent ? 1 : 0) : (a.confirmation_email_sent ? 1 : 0);
      const isSentB = dispatchType === 'portal_access' ? (b.email_sent ? 1 : 0) : (b.confirmation_email_sent ? 1 : 0);
      if (isSentA !== isSentB) return isSentA - isSentB;

      const procRankA = PROCESSION_HIERARCHY[a.procession || 'academic_staff'] || 99;
      const procRankB = PROCESSION_HIERARCHY[b.procession || 'academic_staff'] || 99;
      if (procRankA !== procRankB) return procRankA - procRankB;

      return (a.upf_no || '').localeCompare(b.upf_no || '', undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [staffList, dispatchType, dispatchFacultyFilter, dispatchProcessionFilter, dispatchSessionFilter, dispatchSearchQuery, dispatchStatusFilter, dispatchResponseFilter]);

  const handleDispatchStaffEmails = () => {
    if (selectedDispatchStaffIds.length === 0) return;

    if (dispatchType === 'broadcast') {
      if (!broadcastSubject.trim() || !broadcastBody.trim()) {
        triggerAlert(false, 'Please enter both subject and message body for the announcement.');
        setDispatchLinkError('Please enter both subject and message body for the announcement.');
        return;
      }
      showConfirm(
        'Confirm Emergency Broadcast',
        `You are about to broadcast this custom emergency announcement to ${selectedDispatchStaffIds.length} staff member(s). Please verify that your subject and body contents are correct. Do you want to proceed?`,
        async () => {
          setDispatchingLinks(true);
          setDispatchLinkMessage(null);
          setDispatchLinkError(null);
          try {
            const res = await fetch('/api/admin/academic-staff/dispatch-emails', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'broadcast',
                staffIds: selectedDispatchStaffIds,
                subject: broadcastSubject,
                body: broadcastBody,
              }),
            });
            const json = await res.json();
            if (json.success) {
              triggerAlert(true, json.message || 'Broadcast announcement dispatched successfully.');
              setSelectedDispatchStaffIds([]);
              fetchStaffList();
              loadEmailsSentCount();
            } else {
              triggerAlert(false, json.error || 'Dispatch failed.');
            }
          } catch (err: any) {
            triggerAlert(false, err.message || 'Dispatch error.');
          } finally {
            setDispatchingLinks(false);
          }
        },
        'Broadcast Announcement',
        'danger'
      );
      return;
    }

    const emailTypeLabel =
      dispatchType === 'portal_access' ? 'Portal Access' : 'Seat Confirmation';

    showConfirm(
      'Check Email Template Reminder',
      `You are about to dispatch ${selectedDispatchStaffIds.length} ${emailTypeLabel} email(s). Please verify that you have checked the email contents and made any necessary changes to the corresponding email template first. Do you want to proceed?`,
      async () => {
        setDispatchingLinks(true);
        setDispatchLinkMessage(null);
        setDispatchLinkError(null);
        try {
          if (dispatchType === 'portal_access') {
            const res = await fetch('/api/admin/academic-staff/send-magic-links', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                staffIds: selectedDispatchStaffIds,
                sendAllUnsent: false,
                convocation_year: yearFilter,
              }),
            });
            const json = await res.json();
            if (json.success) {
              triggerAlert(true, json.message || 'Portal access links dispatched successfully.');
              setSelectedDispatchStaffIds([]);
              fetchStaffList();
              loadEmailsSentCount();
            } else {
              triggerAlert(false, json.error || 'Dispatch failed.');
            }
          } else {
            const res = await fetch('/api/admin/academic-staff/dispatch-emails', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                staffIds: selectedDispatchStaffIds,
                sessionNumber: selectedSeatingSession,
                sendAllSession: false,
              }),
            });
            const json = await res.json();
            if (json.success) {
              triggerAlert(true, json.message || 'Seat confirmation emails dispatched successfully.');
              setSelectedDispatchStaffIds([]);
              fetchStaffList();
              loadEmailsSentCount();
            } else {
              triggerAlert(false, json.error || 'Dispatch failed.');
            }
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Dispatch error.');
        } finally {
          setDispatchingLinks(false);
        }
      },
      'Dispatch Emails',
      'primary'
    );
  };

  const handleExportDirectoryExcel = () => {
    if (!filteredDirectoryStaff || filteredDirectoryStaff.length === 0) {
      triggerAlert(false, 'No staff records available to export.');
      return;
    }

    const exportRows = filteredDirectoryStaff.map((staff, idx) => {
      const isChancellor = (staff.procession || 'academic_staff') === 'chancellor';
      const attendanceStatus = isChancellor
        ? (staff.attending_convocation === false ? 'Not Attending' : 'Attending')
        : (staff.attending_convocation === true ? 'Attending' : staff.attending_convocation === false ? 'Not Attending' : 'Unspecified');
      
      const sessions = Array.isArray(staff.preferred_sessions) && staff.preferred_sessions.length > 0
        ? staff.preferred_sessions.map((s: any) => `Session ${s}`).join(', ')
        : isChancellor
        ? activeConvocationSessions.map((s: number) => `Session ${s}`).join(', ')
        : staff.session_number
        ? `Session ${staff.session_number}`
        : 'None';

      const procObj = PROCESSIONS.find((p) => p.key === staff.procession);
      const processionLabel = procObj ? procObj.label : (staff.procession || 'Academic Staff Procession');

      return {
        '#': idx + 1,
        'UPF Number': staff.upf_no || '-',
        'Staff Member Name': staff.name || '-',
        'Appointment Date': staff.appointment_date ? formatDateDDMMYYYY(staff.appointment_date) : '-',
        'Procession': processionLabel,
        'Session': sessions,
        'Attendance': attendanceStatus,
        'Faculty / Entity': staff.faculty || '-',
        'Designation': staff.designation || '-',
        'NIC Number': staff.nic_no || '-',
        'Email Address': staff.email || '-',
        'Eligible Cloak': staff.eligible_cloak || 'None',
        'Status': staff.change_request_status || 'Pending Review',
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Staff Registry');

    const dateStr = new Date().toISOString().split('T')[0];
    let fileName = `Staff_Registry_Export_${dateStr}.xlsx`;
    if (processionFilter && sessionFilter) {
      fileName = `Staff_Registry_${processionFilter}_Session_${sessionFilter}_${dateStr}.xlsx`;
    } else if (processionFilter) {
      fileName = `Staff_Registry_${processionFilter}_${dateStr}.xlsx`;
    } else if (sessionFilter) {
      fileName = `Staff_Registry_Session_${sessionFilter}_${dateStr}.xlsx`;
    }

    XLSX.writeFile(workbook, fileName);
    triggerAlert(true, `Exported ${exportRows.length} staff record(s) to Excel successfully.`);
  };

  const filteredImportedStaff = React.useMemo(() => {
    const list = staffList.filter((s) => {
      if (importedFacultyFilter && s.faculty !== importedFacultyFilter) return false;
      if (importedProcessionFilter && (s.procession || 'academic_staff') !== importedProcessionFilter) return false;
      if (importedSearchIndex) {
        const q = importedSearchIndex.toLowerCase().trim();
        const matchName = (s.name || '').toLowerCase().includes(q);
        const matchUpf = (s.upf_no || '').toLowerCase().includes(q);
        const matchNic = (s.nic_no || '').toLowerCase().includes(q);
        const matchEmail = (s.email || '').toLowerCase().includes(q);
        const matchDesig = (s.designation || '').toLowerCase().includes(q);
        if (!matchName && !matchUpf && !matchNic && !matchEmail && !matchDesig) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const aRank = PROCESSION_HIERARCHY[a.procession || 'academic_staff'] || 99;
      const bRank = PROCESSION_HIERARCHY[b.procession || 'academic_staff'] || 99;
      if (aRank !== bRank) return aRank - bRank;
      return (a.upf_no || '').localeCompare(b.upf_no || '', undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [staffList, importedFacultyFilter, importedProcessionFilter, importedSearchIndex]);

  const handleBulkDeleteStaff = () => {
    if (selectedImportedStaffIds.length === 0) return;
    showConfirm(
      'Delete Academic Staff Members',
      `Are you sure you want to delete the ${selectedImportedStaffIds.length} selected staff members? This action is permanent and will delete all their records.`,
      async () => {
        try {
          const res = await fetch('/api/admin/academic-staff/delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: selectedImportedStaffIds }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, 'Selected staff members deleted successfully.');
            setSelectedImportedStaffIds([]);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Failed to delete selected staff.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Delete error.');
        }
      },
      'Delete Selected Staff',
      'danger'
    );
  };

  const handleDeleteSingleStaff = (staffItem: any) => {
    showConfirm(
      'Delete Academic Staff Member',
      `Are you sure you want to delete academic staff member "${staffItem.name}" (${staffItem.upf_no})? This action is permanent.`,
      async () => {
        try {
          const res = await fetch('/api/admin/academic-staff/delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: [staffItem.id] }),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, 'Staff member deleted successfully.');
            setSelectedImportedStaffIds((prev) => prev.filter((id) => id !== staffItem.id));
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Failed to delete staff member.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Delete error.');
        }
      },
      'Delete Staff',
      'danger'
    );
  };

  const handleSaveManualStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualStaffError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nicRegex = /^(?:\d{9}[Vv]|\d{12})$/;
    const nameRegex = /^[\p{L}\s.'\-]+$/u;
    const contactRegex = /^\d{9,10}$/;

    const isChancellor = manualStaffData.procession === 'chancellor';

    if (
      !manualStaffData.name ||
      !manualStaffData.upf_no ||
      !manualStaffData.designation
    ) {
      const msg = 'Please fill in Name, UPF No, and Designation.';
      triggerAlert(false, msg);
      setManualStaffError(msg);
      return;
    }

    if (manualStaffData.email && manualStaffData.email.trim()) {
      if (!emailRegex.test(manualStaffData.email.trim())) {
        const msg = 'Invalid email address format.';
        triggerAlert(false, msg);
        setManualStaffError(msg);
        return;
      }
    } else {
      const msg = 'Valid email address is required.';
      triggerAlert(false, msg);
      setManualStaffError(msg);
      return;
    }

    if (manualStaffData.nic_no && manualStaffData.nic_no.trim()) {
      if (!nicRegex.test(manualStaffData.nic_no.trim())) {
        const msg = 'NIC must be either 12 digits or 9 digits followed by V (case-insensitive).';
        triggerAlert(false, msg);
        setManualStaffError(msg);
        return;
      }
    } else {
      const msg = 'Valid NIC format is required.';
      triggerAlert(false, msg);
      setManualStaffError(msg);
      return;
    }

    if (manualStaffData.contact_no && manualStaffData.contact_no.trim()) {
      if (!contactRegex.test(manualStaffData.contact_no.trim())) {
        const msg = 'Contact number must be sequence of 9 or 10 digits.';
        triggerAlert(false, msg);
        setManualStaffError(msg);
        return;
      }
    }

    if (manualStaffData.appointment_date && manualStaffData.appointment_date.trim()) {
      const apptDate = new Date(manualStaffData.appointment_date);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (isNaN(apptDate.getTime()) || apptDate > today) {
        const msg = 'Appointment date / last promotion date cannot be in the future.';
        triggerAlert(false, msg);
        setManualStaffError(msg);
        return;
      }
    }

    showConfirm(
      'Confirm Add Staff Member',
      `Are you sure you want to register "${manualStaffData.name}" (${manualStaffData.upf_no}) in the ${manualStaffData.procession.toUpperCase()} procession?`,
      async () => {
        setSubmittingManualStaff(true);
        try {
          const res = await fetch('/api/admin/academic-staff/manual-add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(manualStaffData),
          });
          const json = await res.json();
          if (json.success) {
            setShowManualAddModal(false);
            setManualStaffData({
              name: '',
              upf_no: '',
              nic_no: '',
              email: '',
              designation: '',
              appointment_date: '',
              faculty: '',
              contact_no: '',
              procession: 'chancellor',
              staff_category: 'other_academic_staff',
              seating_location: 'stage',
            });
            triggerAlert(true, json.message || 'Staff member added successfully.');
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Failed to add staff member.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Network error.');
        } finally {
          setSubmittingManualStaff(false);
        }
      },
      'Add Staff Member',
      'primary'
    );
  };

  const handleSaveEditedStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nicRegex = /^(?:\d{9}[Vv]|\d{12})$/;
    const nameRegex = /^[\p{L}\s.'\-]+$/u;
    const contactRegex = /^\d{9,10}$/;

    if (
      !editingStaff.name ||
      !editingStaff.upf_no ||
      !editingStaff.designation
    ) {
      triggerAlert(false, 'Please fill in Name, UPF No, and Designation.');
      return;
    }

    if (editingStaff.upf_no.trim() === '' || editingStaff.upf_no.trim() === '-') {
      triggerAlert(false, "UPF Number cannot be empty or '-'.");
      return;
    }

    if (editingStaff.email && editingStaff.email.trim()) {
      if (!emailRegex.test(editingStaff.email.trim())) {
        triggerAlert(false, 'Invalid email address format.');
        return;
      }
    }

    if (editingStaff.nic_no && editingStaff.nic_no.trim()) {
      if (!nicRegex.test(editingStaff.nic_no.trim())) {
        triggerAlert(false, 'Invalid NIC format. Must be either 12 digits or 9 digits followed by V (case-insensitive).');
        return;
      }
    }

    if (!nameRegex.test(editingStaff.name.trim())) {
      triggerAlert(false, 'Full name cannot contain numbers or special characters.');
      return;
    }

    if (editingStaff.contact_no && editingStaff.contact_no.trim()) {
      if (!contactRegex.test(editingStaff.contact_no.trim())) {
        triggerAlert(false, 'Contact number must be sequence of 9 or 10 digits.');
        return;
      }
    }

    if (editingStaff.appointment_date) {
      const apptDate = new Date(editingStaff.appointment_date);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (isNaN(apptDate.getTime()) || apptDate > today) {
        triggerAlert(false, 'Appointment date / last promotion date cannot be in the future.');
        return;
      }
    }

    showConfirm(
      'Confirm Staff Record Update',
      `Are you sure you want to save modifications for academic staff member "${editingStaff.name}" (${editingStaff.upf_no})?`,
      async () => {
        setSavingEditStaff(true);
        try {
          const res = await fetch('/api/admin/academic-staff/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editingStaff),
          });
          const json = await res.json();
          if (json.success) {
            triggerAlert(true, json.message || 'Staff record updated successfully.');
            setEditingStaff(null);
            fetchStaffList();
          } else {
            triggerAlert(false, json.error || 'Failed to update staff record.');
          }
        } catch (err: any) {
          triggerAlert(false, err.message || 'Error updating staff record.');
        } finally {
          setSavingEditStaff(false);
        }
      },
      'Save Modifications',
      'primary'
    );
  };

  return (
    <div className="space-y-6">
      {/* SubTab 1: Excel Import & Imported Staff Registry */}
      {subTab === 'import' && (
        <>
          {/* Card 1: Staff Onboarding */}
          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                  <span>Staff Onboarding</span>
                  <InfoTooltip content="Upload Excel file containing Academic Staff records to validate and import into the system." />
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Excel sheet headers must contain: <code className="font-mono text-blue-600 dark:text-blue-400">Name</code>, <code className="font-mono text-blue-600 dark:text-blue-400">NIC</code>, <code className="font-mono text-blue-600 dark:text-blue-400">UPF No</code>, <code className="font-mono text-blue-600 dark:text-blue-400">Email</code>, <code className="font-mono text-blue-600 dark:text-blue-400">Designation</code>, <code className="font-mono text-blue-600 dark:text-blue-400">Appointment Date / Last Promotion Date</code>, <code className="font-mono text-blue-600 dark:text-blue-400">Faculty</code>, <code className="font-mono text-blue-600 dark:text-blue-400">Contact No</code>.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowManageFacultiesModal(true);
                    fetchFacultiesList();
                  }}
                  className="border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold h-9 text-xs rounded-xl flex items-center gap-1.5 shrink-0"
                >
                  <Building2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  Manage Faculties / Entities
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowManageDesignationsModal(true)}
                  className="border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold h-9 text-xs rounded-xl flex items-center gap-1.5 shrink-0"
                >
                  <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  Manage Positions
                </Button>
                <Button
                  onClick={() => setShowManualAddModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-xl shadow-md shadow-blue-500/10 flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Add Staff Member
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Procession Target Selection Bar for Onboarding */}
              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Target Procession <span className="text-red-500">*</span>
                    </Label>
                    <p className="text-[10px] text-slate-500">
                      Select which procession list these staff members belong to activate file upload.
                    </p>
                  </div>
                  <div className="w-full sm:w-80">
                    <select
                      id="target-procession-select"
                      value={targetProcession}
                      onChange={(e) => setTargetProcession(e.target.value)}
                      className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
                    >
                      <option value="">-- Select Procession --</option>
                      {PROCESSIONS.map((proc) => (
                        <option key={proc.key} value={proc.key}>
                          {proc.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div
                onDragOver={targetProcession ? handleDragOver : undefined}
                onDragEnter={targetProcession ? handleDragEnter : undefined}
                onDragLeave={targetProcession ? handleDragLeave : undefined}
                onDrop={targetProcession ? handleDrop : undefined}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                  !targetProcession
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 opacity-60 cursor-not-allowed'
                    : isDragging
                    ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 shadow-xl scale-[1.01] ring-4 ring-blue-500/20'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50'
                }`}
              >
                {!targetProcession ? (
                  <div className="space-y-2 py-2">
                    <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      File Selection Disabled
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500">
                      Please select a procession from the dropdown above to activate file upload.
                    </p>
                  </div>
                ) : isDragging ? (
                  <div className="space-y-2 pointer-events-none py-2">
                    <Upload className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto animate-bounce" />
                    <p className="text-sm font-bold text-blue-700 dark:text-blue-300">
                      Drop Academic Staff Excel file here to upload
                    </p>
                    <p className="text-xs text-blue-600/80 dark:text-blue-400/80">
                      Release file to begin validation & staging preview
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {excelFile ? excelFile.name : 'Select or drag & drop Academic Staff Excel file (.xlsx, .csv)'}
                    </p>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleExcelUpload}
                      className="hidden"
                      id="staff-excel-input"
                      disabled={!targetProcession}
                    />
                    <div className="mt-4 flex justify-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!targetProcession}
                        onClick={() => document.getElementById('staff-excel-input')?.click()}
                        className="text-xs font-bold"
                      >
                        Browse Excel File
                      </Button>

                      {validating && (
                        <div className="flex items-center text-xs font-medium text-blue-600 gap-1.5">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Parsing & Validating...</span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Validation Staging Grid - Inline Normal View */}
              {validationResult && validationResult.results && (
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-550 dark:text-slate-400">
                      Staging Data details are loaded.
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setShowStagingModal(true)}
                      className="border-slate-200 dark:border-slate-800 text-blue-600 hover:text-blue-750 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-xs font-bold h-8 rounded-lg px-3"
                    >
                      Re-open Pop-up View
                    </Button>
                  </div>
                  {renderStaffStagingGrid(false)}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 2: Imported Staff Registry */}
          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm mt-6">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                  <span>Imported Staff Registry</span>
                  <InfoTooltip content="All raw academic staff entries currently uploaded to the database, prior to email dispatch. Manage or bulk delete these rows to clear staff cohorts." />
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Manage and clean imported academic staff records. Use bulk delete to undo wrong Excel ingestion sheets.</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    Total: {filteredImportedStaff.length}
                  </span>
                </CardDescription>
              </div>
              {selectedImportedStaffIds.length > 0 && (
                <Button
                  onClick={handleBulkDeleteStaff}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold h-9 text-xs rounded-lg px-4 shadow flex items-center gap-1.5"
                >
                  <Trash2 className="h-4 w-4" />
                  Bulk Delete Selected ({selectedImportedStaffIds.length})
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
              {/* Filters Row */}
              <div className="mx-4 mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
                <div className="space-y-1">
                  <Label htmlFor="importedStaffSearch" className="text-[9px] uppercase font-bold text-slate-500">
                    Keyword Search
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-450" />
                    <Input
                      id="importedStaffSearch"
                      value={importedSearchIndex}
                      onChange={(e) => setImportedSearchIndex(e.target.value)}
                      placeholder="Search by UPF, NIC, name, email..."
                      className="pl-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-600 w-full"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="importedStaffFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                    Faculty / Entity
                  </Label>
                  <select
                    id="importedStaffFaculty"
                    value={importedFacultyFilter}
                    onChange={(e) => setImportedFacultyFilter(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                  >
                    <option value="">All Faculties / Entities</option>
                    {faculties.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="importedStaffProcession" className="text-[9px] uppercase font-bold text-slate-500">
                    Procession
                  </Label>
                  <select
                    id="importedStaffProcession"
                    value={importedProcessionFilter}
                    onChange={(e) => setImportedProcessionFilter(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                  >
                    <option value="">All Processions</option>
                    {PROCESSIONS.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {(importedFacultyFilter || importedProcessionFilter || importedSearchIndex) && (
                  <div className="flex items-end justify-start">
                    <Button
                      onClick={() => {
                        setImportedFacultyFilter('');
                        setImportedProcessionFilter('');
                        setImportedSearchIndex('');
                      }}
                      variant="outline"
                      size="sm"
                      className="text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 h-8 rounded-lg"
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>

              {/* Staff Table */}
              <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4">
                <div className="overflow-x-auto">
                  <Table className="w-full min-w-[800px] border-collapse text-left">
                    <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                      <TableRow className="border-b border-slate-100 dark:border-slate-900">
                        <TableHead className="w-10 px-4 py-3">
                          <input
                            type="checkbox"
                            checked={
                              filteredImportedStaff.length > 0 &&
                              filteredImportedStaff.every((s) =>
                                selectedImportedStaffIds.includes(s.id),
                              )
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                const allIds = filteredImportedStaff.map((s) => s.id);
                                setSelectedImportedStaffIds(
                                  Array.from(new Set([...selectedImportedStaffIds, ...allIds]))
                                );
                              } else {
                                const allIds = filteredImportedStaff.map((s) => s.id);
                                setSelectedImportedStaffIds(
                                  selectedImportedStaffIds.filter((id) => !allIds.includes(id))
                                );
                              }
                            }}
                            className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"
                          />
                        </TableHead>
                        <TableHead className="w-10 px-2 py-3 text-center font-bold text-xs">#</TableHead>
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-48">
                          UPF & NIC No
                        </TableHead>
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                          Full Name & Designation
                        </TableHead>
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                          Procession & Category
                        </TableHead>
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                          Email & Contact No
                        </TableHead>
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-48">
                          Faculty / Entity & Appointment
                        </TableHead>
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-20 text-center">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredImportedStaff.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            className="text-center py-8 text-slate-400 dark:text-slate-500 italic text-xs"
                          >
                            No imported academic staff records found matching the filters.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredImportedStaff.slice(0, visibleImportedCount).map((st, index) => {
                          const proc = st.procession || 'academic_staff';
                          return (
                          <TableRow
                            key={st.id}
                            className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
                          >
                            <TableCell className="px-4 py-3">
                              <input
                                type="checkbox"
                                checked={selectedImportedStaffIds.includes(st.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedImportedStaffIds([...selectedImportedStaffIds, st.id]);
                                  } else {
                                    setSelectedImportedStaffIds(
                                      selectedImportedStaffIds.filter((id) => id !== st.id)
                                    );
                                  }
                                }}
                                className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"
                              />
                            </TableCell>
                            <TableCell className="px-2 py-3 text-center font-bold text-slate-550 text-xs">
                              {index + 1}
                            </TableCell>
                            <TableCell className="px-4 py-3 font-mono text-xs">
                              <div className="font-bold text-slate-850 dark:text-white">
                                {st.upf_no}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-500 mt-0.5">
                                NIC: {st.nic_no || "-"}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-bold text-slate-850 dark:text-white">
                                {st.name}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-500 font-medium mt-0.5">
                                {st.designation}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              {renderProcessionBadge(proc)}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-bold text-slate-800 dark:text-slate-300">
                                {st.email}
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                {st.contact_no || "-"}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-semibold text-slate-800 dark:text-slate-300">
                                {st.faculty}
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                                {st.appointment_date ? formatDateDDMMYYYY(st.appointment_date) : "-"}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <Button
                                  size="xs"
                                  onClick={() => setEditingStaff(st)}
                                  className="h-7 text-[10px] px-2.5 rounded-lg bg-blue-650 hover:bg-blue-750 text-black dark:text-white font-bold flex items-center gap-1 shadow shadow-blue-500/20"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="xs"
                                  onClick={() => handleDeleteSingleStaff(st)}
                                  className="text-red-500 hover:text-red-750 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50/50 dark:hover:bg-red-950/20 font-bold"
                                >
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                      )}
                    </TableBody>
                  </Table>
                </div>

                <InfiniteScrollSentinel
                  onLoadMore={() => setVisibleImportedCount((prev) => Math.min(prev + 100, filteredImportedStaff.length))}
                  hasMore={visibleImportedCount < filteredImportedStaff.length}
                  currentCount={visibleImportedCount}
                  totalCount={filteredImportedStaff.length}
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* SubTab 2: Email Dispatcher */}
      {subTab === 'dispatch' && (
        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
          <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4">
            <div className="flex-1 space-y-3">
              <div>
                <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                  <span>Email Dispatcher</span>
                  <InfoTooltip content="Manage and send academic staff onboarding magic links and seat confirmation notification emails." />
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    {dispatchType === 'seat_confirmation'
                      ? 'Manually send procession seat and session confirmation details to assigned academic staff.'
                      : dispatchType === 'broadcast'
                        ? 'Compose and send custom announcements or urgent notifications to selected academic staff.'
                        : 'Manually send onboarding magic link access emails to academic staff members (Daily limit: 300).'}
                  </span>
                </CardDescription>
              </div>

              {/* Visual Daily Email Quota Bar */}
              <div className="p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 max-w-sm">
                <div className="flex justify-between items-center mb-1.5 gap-4">
                  <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-400 tracking-wider">
                    Daily Email Quota
                  </span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-400">
                    {emailsSentCount}/300 Sent ({Math.max(0, 300 - emailsSentCount)} left)
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      emailsSentCount >= 270
                        ? 'bg-red-500'
                        : emailsSentCount >= 200
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                    }`}
                    style={{
                      width: `${Math.min(100, (emailsSentCount / 300) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleDispatchStaffEmails}
              disabled={dispatchingLinks || selectedDispatchStaffIds.length === 0}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4 shadow flex items-center gap-1.5 shrink-0 self-start md:self-center"
            >
              <Mail className="h-4 w-4" />
              Dispatch Emails ({selectedDispatchStaffIds.length} selected)
            </Button>
          </CardHeader>
          <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
            {/* Dispatch Type Tabs */}
            <div className="p-4 pb-0">
              <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl w-fit flex-wrap gap-1">
                <Tooltip>
                  <TooltipTrigger
                    onClick={() => {
                      setDispatchType('portal_access');
                      setSelectedDispatchStaffIds([]);
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      dispatchType === 'portal_access'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    Portal Access Details (
                    <span className="text-yellow-600 dark:text-yellow-400 font-bold">
                      {pendingPortalAccessCount} pending
                    </span>
                    )
                  </TooltipTrigger>
                  <TooltipContent>
                    Onboarding emails containing magic links for academic staff access.
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    onClick={() => {
                      setDispatchType('seat_confirmation');
                      setSelectedDispatchStaffIds([]);
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      dispatchType === 'seat_confirmation'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    Seat Confirmation Details (
                    <span className="text-yellow-600 dark:text-yellow-400 font-bold">
                      {pendingSeatConfirmationCount} pending
                    </span>
                    )
                  </TooltipTrigger>
                  <TooltipContent>
                    Convocation seat and session confirmation details sent to assigned academic staff.
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    onClick={() => {
                      setDispatchType('broadcast');
                      setSelectedDispatchStaffIds([]);
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      dispatchType === 'broadcast'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    Announcement
                  </TooltipTrigger>
                  <TooltipContent>
                    Broadcast custom announcements or direct notifications to selected academic staff.
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Broadcast Composer */}
            {dispatchType === 'broadcast' && (
              <div className="p-4 mx-4 mt-4 bg-amber-500/5 dark:bg-amber-500/5 border border-amber-200/60 dark:border-amber-900/30 rounded-xl space-y-4 text-left">
                <div className="flex items-center gap-2">
                                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Compose Announcement</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                      Compose a custom announcement or direct notification to send to selected academic staff members. You can use placeholders like{' '}
                      <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-[9px] text-blue-600 dark:text-blue-400">
                        {'{{staff_name}}'}
                      </code>
                      ,{' '}
                      <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-[9px] text-blue-600 dark:text-blue-400">
                        {'{{upf_no}}'}
                      </code>
                      , and{' '}
                      <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-[9px] text-blue-600 dark:text-blue-400">
                        {'{{designation}}'}
                      </code>{' '}
                      which will be dynamically customized for each recipient.
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="broadcastSubject" className="text-[10px] uppercase font-bold text-slate-500">
                      Email Subject <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="broadcastSubject"
                      value={broadcastSubject}
                      onChange={(e) => setBroadcastSubject(e.target.value)}
                      placeholder="e.g., IMPORTANT: Academic Staff Convocation Procession Notice"
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs rounded-lg h-9 font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="broadcastBody" className="text-[10px] uppercase font-bold text-slate-500">
                        Message Body (HTML supported) <span className="text-red-500">*</span>
                      </Label>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            setBroadcastBody((prev) => prev + e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="bg-blue-50 dark:bg-blue-950 border border-blue-300 dark:border-blue-700 rounded text-[10px] px-1.5 py-0.5 h-6 text-blue-700 dark:text-blue-300 font-bold focus:outline-none cursor-pointer"
                        defaultValue=""
                      >
                        <option value="" disabled>Insert Placeholder</option>
                        <option value="{{staff_name}}">Staff Name</option>
                        <option value="{{upf_no}}">UPF Number</option>
                        <option value="{{nic_no}}">NIC Number</option>
                        <option value="{{designation}}">Designation</option>
                        <option value="{{faculty}}">Faculty / Entity</option>
                        <option value="{{session_number}}">Session Number</option>
                        <option value="{{session_date}}">Session Date</option>
                        <option value="{{session_time}}">Session Time</option>
                        <option value="{{seating_table}}">Seating Table</option>
                        <option value="{{seating_location}}">Seating Location</option>
                      </select>
                    </div>
                    <textarea
                      id="broadcastBody"
                      value={broadcastBody}
                      onChange={(e) => setBroadcastBody(e.target.value)}
                      placeholder="Type your official announcement or direct notification here..."
                      rows={5}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-850 dark:text-slate-100 px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Filters Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900 mx-4 mt-4">
              <div className="space-y-1">
                <Label htmlFor="staffDispSearch" className="text-[9px] uppercase font-bold text-slate-500">
                  Keyword Search
                </Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-slate-455 pointer-events-none" />
                  <Input
                    id="staffDispSearch"
                    value={dispatchSearchQuery}
                    onChange={(e) => setDispatchSearchQuery(e.target.value)}
                    placeholder="UPF, NIC, Name, Email..."
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg pl-8 h-8 placeholder-slate-450 dark:placeholder-slate-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="staffDispProcession" className="text-[9px] uppercase font-bold text-slate-500">
                  Procession
                </Label>
                <select
                  id="staffDispProcession"
                  value={dispatchProcessionFilter}
                  onChange={(e) => setDispatchProcessionFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Processions</option>
                  {PROCESSIONS.map((proc) => (
                    <option key={proc.key} value={proc.key}>
                      {proc.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="staffDispFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                  Faculty / Entity
                </Label>
                <select
                  id="staffDispFaculty"
                  value={dispatchFacultyFilter}
                  onChange={(e) => setDispatchFacultyFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Faculties / Entities</option>
                  {faculties.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              {(dispatchType === 'seat_confirmation' || dispatchType === 'broadcast') && (
                <div className="space-y-1">
                  <Label htmlFor="staffDispSession" className="text-[9px] uppercase font-bold text-slate-500">
                    Session
                  </Label>
                  <select
                    id="staffDispSession"
                    value={dispatchSessionFilter}
                    onChange={(e) => setDispatchSessionFilter(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                  >
                    <option value="">All Sessions</option>
                    {activeConvocationSessions.map((sNum) => (
                      <option key={sNum} value={String(sNum)}>
                        Session {sNum}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="staffDispStatus" className="text-[9px] uppercase font-bold text-slate-500">
                  Email Status
                </Label>
                <select
                  id="staffDispStatus"
                  value={dispatchStatusFilter}
                  onChange={(e) => setDispatchStatusFilter(e.target.value as any)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Statuses</option>
                  <option value="Sent">Sent</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="staffDispResponseStatus" className="text-[9px] uppercase font-bold text-slate-500">
                  Response Status
                </Label>
                <select
                  id="staffDispResponseStatus"
                  value={dispatchResponseFilter}
                  onChange={(e) => setDispatchResponseFilter(e.target.value as any)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Responses</option>
                  <option value="Pending">Pending Response</option>
                  <option value="Submitted">Response Submitted</option>
                </select>
              </div>
            </div>

            {(dispatchFacultyFilter || dispatchProcessionFilter || dispatchSessionFilter || dispatchSearchQuery || dispatchStatusFilter || dispatchResponseFilter) && (
              <div className="flex justify-end px-4 mt-2">
                <Button
                  onClick={() => {
                    setDispatchFacultyFilter('');
                    setDispatchProcessionFilter('');
                    setDispatchSessionFilter('');
                    setDispatchSearchQuery('');
                    setDispatchStatusFilter('');
                    setDispatchResponseFilter('');
                  }}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 h-8 rounded-lg"
                >
                  Clear Filters
                </Button>
              </div>
            )}

            {/* Table */}
            <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4">
              <div className="overflow-x-auto">
                <Table className="text-xs w-full min-w-[800px]">
                  <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                    <TableRow className="border-b border-slate-200 dark:border-slate-900">
                      <TableHead className="w-12 text-center px-4 py-3">
                        <input
                          type="checkbox"
                          checked={
                            visibleDispatchStaff.length > 0 &&
                            visibleDispatchStaff.every((s) => selectedDispatchStaffIds.includes(s.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              const allIds = visibleDispatchStaff.map((s) => s.id);
                              setSelectedDispatchStaffIds(Array.from(new Set([...selectedDispatchStaffIds, ...allIds])));
                            } else {
                              const allIds = visibleDispatchStaff.map((s) => s.id);
                              setSelectedDispatchStaffIds(
                                selectedDispatchStaffIds.filter((id) => !allIds.includes(id))
                              );
                            }
                          }}
                          className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"
                        />
                      </TableHead>
                      <TableHead className="w-10 px-2 py-3 text-center font-bold text-xs">#</TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-48">
                        UPF & NIC No
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Full Name & Designation
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Faculty / Entity
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Procession
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Email Address
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs text-center w-28">
                        Status
                      </TableHead>
                      {dispatchType === 'portal_access' && (
                        <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs text-center w-40">
                          Timeline Bypass
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleDispatchStaff.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-slate-400 italic text-xs">
                          No staff records found matching the criteria.
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleDispatchStaff.map((st, index) => {
                        const isSent = dispatchType === 'portal_access' ? st.email_sent : st.confirmation_email_sent;
                        return (
                          <TableRow key={st.id} className="border-b border-slate-100 dark:border-slate-900/60">
                            <TableCell className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={selectedDispatchStaffIds.includes(st.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedDispatchStaffIds([...selectedDispatchStaffIds, st.id]);
                                  } else {
                                    setSelectedDispatchStaffIds(
                                      selectedDispatchStaffIds.filter((id) => id !== st.id)
                                    );
                                  }
                                }}
                                className="rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 cursor-pointer"
                              />
                            </TableCell>
                            <TableCell className="px-2 py-3 text-center font-bold text-slate-550 text-xs">
                              {index + 1}
                            </TableCell>
                            <TableCell className="px-4 py-3 font-mono text-xs">
                              <div className="font-bold text-slate-850 dark:text-white">{st.upf_no}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">NIC: {st.nic_no || '-'}</div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-bold text-slate-850 dark:text-white">{st.name}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">{st.designation}</div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs font-medium text-slate-800 dark:text-slate-300">
                              {st.faculty}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs font-medium text-slate-800 dark:text-slate-300">
                              {renderProcessionBadge(st.procession || 'academic_staff')}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs font-mono">
                              {st.email}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                  isSent
                                    ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
                                    : 'bg-amber-500/10 text-amber-650 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20'
                                }`}
                              >
                                {isSent ? 'Sent' : 'Pending'}
                              </span>
                            </TableCell>
                            {dispatchType === 'portal_access' && (
                              <TableCell className="px-4 py-2.5 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                      st.timeline_bypass
                                        ? 'bg-purple-500/10 text-purple-650 dark:text-purple-400 border border-purple-250/20'
                                        : 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                                    }`}
                                  >
                                    {st.timeline_bypass ? 'Bypass Active' : 'No Bypass'}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="xs"
                                    onClick={async () => {
                                      const nextBypass = !st.timeline_bypass;
                                      try {
                                        const res = await fetch('/api/admin/academic-staff/toggle-bypass', {
                                          method: 'POST',
                                          headers: { 'Content-Type': 'application/json' },
                                          body: JSON.stringify({
                                            staffId: st.id,
                                            bypassState: nextBypass,
                                          }),
                                        });
                                        const json = await res.json();
                                        if (res.ok && json.success) {
                                          triggerAlert(true, json.message);
                                          fetchStaffList();
                                        } else {
                                          triggerAlert(false, json.error || 'Failed to update bypass.');
                                        }
                                      } catch {
                                        triggerAlert(false, 'Connection error.');
                                      }
                                    }}
                                    className="h-6 text-[10px] px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded"
                                  >
                                    {st.timeline_bypass ? 'Revoke' : 'Grant'}
                                  </Button>
                                </div>
                              </TableCell>
                            )}
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SubTab 3: Staff Registry */}
      {subTab === 'directory' && (
        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 gap-4">
            <div>
              <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                <span>Staff Registry</span>
                <InfoTooltip content="Complete registry of all onboarded academic staff members, their verified credentials, session allocations, cloak requirements, and portal access status." />
              </CardTitle>
              <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                <span>View, search, edit, and manage all academic staff member records in the registry.</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {filteredDirectoryStaff.length === staffList.length
                    ? `Total Staff: ${staffList.length}`
                    : `Showing: ${filteredDirectoryStaff.length} of ${staffList.length} Staff`}
                </span>
              </CardDescription>
            </div>

            <Button
              onClick={handleExportDirectoryExcel}
              disabled={filteredDirectoryStaff.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-9 text-xs rounded-xl px-4 flex items-center gap-1.5 shrink-0 shadow-sm"
              title="Download filtered staff registry dataset as Excel (.xlsx)"
            >
              <Download className="h-4 w-4" />
              <span>Export Staff List ({filteredDirectoryStaff.length})</span>
            </Button>
          </CardHeader>
          <CardContent className="p-0 overflow-hidden border-t border-slate-100 dark:border-slate-900">
            {/* Filter controls */}
            <div className="mx-4 mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 bg-slate-100/30 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
              <div className="space-y-1 col-span-1 md:col-span-2">
                <Label htmlFor="dirSearch" className="text-[9px] uppercase font-bold text-slate-500">
                  Keyword Search
                </Label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <Input
                    id="dirSearch"
                    placeholder="Search name, UPF, NIC, email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-slate-850 dark:text-slate-100 text-xs rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-600 w-full"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="dirProcession" className="text-[9px] uppercase font-bold text-slate-500">
                  Procession
                </Label>
                <select
                  id="dirProcession"
                  value={processionFilter}
                  onChange={(e) => setProcessionFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Processions</option>
                  {PROCESSIONS.map((proc) => (
                    <option key={proc.key} value={proc.key}>{proc.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="dirFaculty" className="text-[9px] uppercase font-bold text-slate-500">
                  Faculty / Entity
                </Label>
                <select
                  id="dirFaculty"
                  value={facultyFilter}
                  onChange={(e) => setFacultyFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Faculties / Entities</option>
                  {faculties.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="dirSession" className="text-[9px] uppercase font-bold text-slate-500">
                  Session
                </Label>
                <select
                  id="dirSession"
                  value={sessionFilter}
                  onChange={(e) => setSessionFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Sessions</option>
                  {activeConvocationSessions.map((sNum) => (
                    <option key={sNum} value={String(sNum)}>
                      Session {sNum}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="dirAttendance" className="text-[9px] uppercase font-bold text-slate-500">
                  Attendance
                </Label>
                <select
                  id="dirAttendance"
                  value={attendanceFilter}
                  onChange={(e) => setAttendanceFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Attendance</option>
                  <option value="attending">Attending</option>
                  <option value="not_attending">Not Attending</option>
                  <option value="unspecified">Unspecified / Pending</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="dirCloak" className="text-[9px] uppercase font-bold text-slate-500">
                  Cloak
                </Label>
                <select
                  id="dirCloak"
                  value={cloakFilter}
                  onChange={(e) => setCloakFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">All Cloaks</option>
                  <option value="None">None</option>
                  <option value="Ceremonial">Ceremonial</option>
                  <option value="Master">Master</option>
                  <option value="Bachelor">Bachelor</option>
                  <option value="Doctoral / PhD">Doctoral / PhD</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Certificate">Certificate</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="dirYear" className="text-[9px] uppercase font-bold text-slate-500">
                  Year
                </Label>
                <select
                  id="dirYear"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-lg focus:outline-none h-8 font-bold"
                >
                  <option value="">Active Year</option>
                  <option value="all">All Years</option>
                  {availableYears.map((y) => (
                    <option key={y.convocation_year} value={y.convocation_year}>
                      {y.convocation_year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(searchQuery || processionFilter || facultyFilter || sessionFilter || attendanceFilter || cloakFilter || yearFilter) && (
              <div className="flex justify-end px-4 mt-2">
                <Button
                  onClick={() => {
                    setSearchQuery('');
                    setProcessionFilter('');
                    setFacultyFilter('');
                    setSessionFilter('');
                    setAttendanceFilter('');
                    setCloakFilter('');
                    setYearFilter('');
                  }}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 h-8 rounded-lg"
                >
                  Clear Filters
                </Button>
              </div>
            )}

            {/* Table */}
            <div className="border border-slate-200 dark:border-slate-900 rounded-xl overflow-hidden overflow-x-auto mx-4 my-4">
              <div className="overflow-x-auto">
                <Table className="w-full min-w-[950px] border-collapse text-left text-xs">
                  <TableHeader className="bg-slate-100/50 dark:bg-slate-800">
                    <TableRow className="border-b border-slate-100 dark:border-slate-900">
                      <TableHead className="w-10 px-2 py-3 text-center font-bold text-xs">#</TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs w-48">
                        UPF & NIC No
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Full Name & Designation
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Procession
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Faculty / Entity & Year
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Attendance & Session
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs">
                        Eligible Cloak
                      </TableHead>
                      <TableHead className="text-slate-600 dark:text-slate-400 font-bold px-4 py-3 text-xs text-center w-28">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingList ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                          Loading staff directory...
                        </TableCell>
                      </TableRow>
                    ) : filteredDirectoryStaff.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-slate-400 dark:text-slate-500 italic text-xs">
                          No staff records found matching the active filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDirectoryStaff.map((staff, index) => {
                        const proc = staff.procession || 'academic_staff';

                        return (
                          <TableRow key={staff.id} className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                            <TableCell className="px-2 py-3 text-center font-bold text-slate-550 text-xs">
                              {index + 1}
                            </TableCell>
                            <TableCell className="px-4 py-3 font-mono text-xs">
                              <div className="font-bold text-slate-850 dark:text-white">
                                {staff.upf_no}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-500 mt-0.5">
                                NIC: {staff.nic_no || "-"}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-bold text-slate-850 dark:text-white">
                                {staff.name}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-500 font-medium mt-0.5">
                                {staff.designation}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div>
                                {(() => {
                                  const seatingObj = staff.session_seating;
                                  if (seatingObj && typeof seatingObj === 'object' && Object.keys(seatingObj).length > 0) {
                                    const uniqueProcs = Array.from(new Set(Object.values(seatingObj).map((val: any) => val?.procession || proc)));
                                    if (uniqueProcs.length > 1) {
                                      return (
                                        <div className="space-y-1">
                                          {Object.entries(seatingObj).map(([sessKey, val]: [string, any]) => (
                                            <div key={sessKey} className="flex items-center gap-1">
                                              <span className="text-[9px] font-mono font-bold text-slate-400">S{sessKey}:</span>
                                              {renderProcessionBadge(val?.procession || proc)}
                                            </div>
                                          ))}
                                        </div>
                                      );
                                    }
                                  }
                                  return renderProcessionBadge(proc);
                                })()}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-semibold text-slate-800 dark:text-slate-300">
                                {staff.faculty || <span className="italic text-slate-400">-</span>}
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                Year: {staff.convocation_year || '2026'}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              {(() => {
                                const isChancellor = proc === 'chancellor';
                                const isAttending = isChancellor ? (staff.attending_convocation !== false) : (staff.attending_convocation === true);
                                const isNotAttending = !isChancellor && staff.attending_convocation === false;

                                let displaySessions: number[] = [];
                                const preferred = Array.isArray(staff.preferred_sessions)
                                  ? staff.preferred_sessions.map((x: any) => Number(x))
                                  : isChancellor
                                  ? (convocationSessionsList.length > 0 ? convocationSessionsList.map((cs: any) => Number(cs.session_number)) : [1, 2, 3, 4])
                                  : (staff.session_number ? [Number(staff.session_number)] : []);
                                const excluded = (staff.excluded_sessions || []).map((x: any) => Number(x));
                                displaySessions = Array.from(new Set<number>(preferred))
                                  .filter((s) => !excluded.includes(s))
                                  .sort((a, b) => a - b);

                                return (
                                  <div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {isAttending ? (
                                        <Badge className="bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50 font-bold text-[9.5px]">
                                          Attending
                                        </Badge>
                                      ) : isNotAttending ? (
                                        <Badge variant="outline" className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 font-bold text-[9.5px]">
                                          Not Attending
                                        </Badge>
                                      ) : (
                                        <Badge variant="outline" className="text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 text-[9.5px]">
                                          No Response
                                        </Badge>
                                      )}
                                    </div>
                                    {displaySessions.length > 0 ? (
                                      <div className="flex flex-wrap gap-1 mt-1.5">
                                        {displaySessions.map((s: number) => (
                                          <Badge
                                            key={s}
                                            variant="secondary"
                                            className="text-[9px] font-mono px-1 py-0 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold"
                                          >
                                            S{s}
                                          </Badge>
                                        ))}
                                      </div>
                                    ) : isAttending ? (
                                      <div className="text-[10px] text-slate-400 italic mt-1">No Sessions</div>
                                    ) : null}
                                  </div>
                                );
                              })()}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs">
                              <div className="font-semibold text-slate-800 dark:text-slate-300">
                                {proc === 'chancellor' ? (
                                  <span className="font-bold text-purple-600 dark:text-purple-400">Ceremonial</span>
                                ) : (
                                  staff.eligible_cloak || <span className="italic text-slate-400">None</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-center">
                              {(() => {
                                const isApproved = staff.change_request_status === 'Approved';
                                const isRejected = staff.change_request_status === 'Rejected';
                                const displayLabel = isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending';

                                if (isRejected) {
                                  const reason = staff.change_request_rejection_reason || 'No specific reason specified.';
                                  return (
                                    <div className="flex items-center justify-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          showConfirm(
                                            'Rejected Change Request Details',
                                            `Rejection Reason for ${staff.name} (${staff.upf_no}):\n\n"${reason}"`,
                                            () => {},
                                            'Close',
                                            'primary'
                                          );
                                        }}
                                        className="inline-flex items-center gap-1 cursor-pointer focus:outline-none"
                                        title={`Click to view rejection details: ${reason}`}
                                      >
                                        <Badge
                                          variant="outline"
                                          className="text-[9.5px] font-bold bg-red-50 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-800 hover:bg-red-100 transition-colors"
                                        >
                                          <span>Rejected</span>
                                        </Badge>
                                      </button>
                                      <InfoTooltip
                                        content={
                                          <div>
                                            <p className="font-bold text-red-600 dark:text-red-400 mb-0.5">Rejection Reason:</p>
                                            <p className="text-[11px] leading-snug">{reason}</p>
                                          </div>
                                        }
                                      />
                                    </div>
                                  );
                                }

                                return (
                                  <Badge
                                    variant="outline"
                                    className={`text-[9.5px] font-bold ${
                                      isApproved
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                                        : 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                                    }`}
                                  >
                                    {displayLabel}
                                  </Badge>
                                );
                              })()}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SubTab 4: Staff Audit Center (Master-Detail Workspace) */}
      {subTab === 'change_requests' && (
        <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                <span>Staff Audit Center</span>
                <InfoTooltip content="Audit academic staff submissions, review designation or appointment date correction requests, edit member details, and approve members for Seating Allocation." />
              </CardTitle>
              <CardDescription className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                <span>Master-detail workspace for audit verification. Academic staff members must be approved here before entering Seating Allocation. Use Arrow keys to navigate between candidates.</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  Total: {filteredAuditStaff.length}
                </span>
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={async () => {
                setIsSpinning(true);
                await fetchStaffList();
                setTimeout(() => setIsSpinning(false), 600);
              }}
              disabled={loadingList || isSpinning}
              title="Refresh staff audit center"
              className="h-8 w-8 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-xl shrink-0 transition-all active:scale-90"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingList || isSpinning ? 'animate-spin' : ''}`} />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filter Bar */}
            <div className="flex flex-wrap xl:flex-nowrap items-end gap-2 bg-slate-100/50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800 w-full">
              <div className="space-y-1 flex-[1.4] min-w-[160px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Search Candidate</Label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <Input
                    placeholder="Search name, UPF, NIC, email..."
                    value={auditSearchQuery}
                    onChange={(e) => setAuditSearchQuery(e.target.value)}
                    className="pl-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-100 text-[11px] rounded-lg h-8 placeholder-slate-400 dark:placeholder-slate-500 w-full"
                  />
                </div>
              </div>

              <div className="space-y-1 flex-1 min-w-[100px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Audit Status</Label>
                <select
                  value={auditStatusFilter}
                  onChange={(e) => setAuditStatusFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded-lg focus:outline-none h-8 font-semibold truncate"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Audit Statuses</option>
                  <option value="Pending" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Pending Approval</option>
                  <option value="Approved" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Approved</option>
                  <option value="Rejected" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Rejected</option>
                </select>
              </div>

              <div className="space-y-1 flex-1 min-w-[100px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Staff Response</Label>
                <select
                  value={auditResponseFilter}
                  onChange={(e) => setAuditResponseFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded-lg focus:outline-none h-8 font-semibold truncate"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Responses</option>
                  <option value="submitted" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Submitted</option>
                  <option value="pending" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Pending</option>
                </select>
              </div>

              <div className="space-y-1 flex-1 min-w-[100px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Attendance</Label>
                <select
                  value={auditAttendanceFilter}
                  onChange={(e) => setAuditAttendanceFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded-lg focus:outline-none h-8 font-semibold truncate"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Attendance</option>
                  <option value="attending" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Attending</option>
                  <option value="not_attending" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Not Attending</option>
                  <option value="unspecified" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Unspecified</option>
                </select>
              </div>

              <div className="space-y-1 flex-1 min-w-[100px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Eligible Cloak</Label>
                <select
                  value={auditCloakFilter}
                  onChange={(e) => setAuditCloakFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded-lg focus:outline-none h-8 font-semibold truncate"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Cloaks</option>
                  <option value="None" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">None</option>
                  <option value="Ceremonial" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Ceremonial</option>
                  <option value="Master" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Master</option>
                  <option value="Bachelor" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Bachelor</option>
                  <option value="Doctoral / PhD" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Doctoral / PhD</option>
                  <option value="Diploma" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Diploma</option>
                </select>
              </div>

              <div className="space-y-1 flex-1 min-w-[100px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Procession</Label>
                <select
                  value={auditProcessionFilter}
                  onChange={(e) => setAuditProcessionFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded-lg focus:outline-none h-8 font-semibold truncate"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Processions</option>
                  {PROCESSIONS.map((p) => (
                    <option key={p.key} value={p.key} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 flex-1 min-w-[90px]">
                <Label className="text-[9px] uppercase font-bold text-slate-500 truncate block">Session</Label>
                <select
                  value={auditSessionFilter}
                  onChange={(e) => setAuditSessionFilter(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-800 dark:text-slate-100 px-2 py-1 rounded-lg focus:outline-none h-8 font-semibold truncate"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Sessions</option>
                  {convocationSessionsList && convocationSessionsList.length > 0 ? (
                    convocationSessionsList.map((sess: any) => (
                      <option key={sess.id || sess.session_number} value={String(sess.session_number)} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                        Session {sess.session_number}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="1" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Session 1</option>
                      <option value="2" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Session 2</option>
                      <option value="3" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Session 3</option>
                      <option value="4" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Session 4</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {(auditSearchQuery || auditStatusFilter || auditResponseFilter || auditEmailFilter || auditAttendanceFilter || auditCloakFilter || auditSessionFilter || auditProcessionFilter || auditFacultyFilter) && (
              <div className="flex justify-end">
                <Button
                  onClick={() => {
                    setAuditSearchQuery('');
                    setAuditStatusFilter('');
                    setAuditResponseFilter('');
                    setAuditEmailFilter('');
                    setAuditAttendanceFilter('');
                    setAuditCloakFilter('');
                    setAuditSessionFilter('');
                    setAuditProcessionFilter('');
                    setAuditFacultyFilter('');
                  }}
                  variant="outline"
                  size="sm"
                  className="text-[11px] font-bold border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 h-7 rounded-lg"
                >
                  Reset Filters
                </Button>
              </div>
            )}

            {/* Master-Detail Split Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
              {/* Left Sidebar List */}
              <Card className="lg:col-span-1 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-sm overflow-hidden flex flex-col max-h-[750px]">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-sm font-bold text-slate-955 dark:text-white tracking-wider flex items-center gap-1.5">
                        <span>Candidate Registry</span>
                        <InfoTooltip content="List of all academic staff members for audit verification." />
                      </CardTitle>
                      <CardDescription className="text-[10px] text-slate-500 mt-0.5">
                        List of all academic staff members who received registration emails.
                      </CardDescription>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                          <span>Submitted:</span>
                          <span className="text-blue-600 dark:text-blue-400 font-extrabold">
                            {filteredAuditStaff.filter(s => s.response_submitted || s.submitted_at).length}
                          </span>
                          <span className="text-slate-400">/</span>
                          <span>{filteredAuditStaff.length}</span>
                        </div>
                        <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                          <span>Approved:</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                            {filteredAuditStaff.filter(s => s.change_request_status === 'Approved').length}
                          </span>
                          <span className="text-slate-400">/</span>
                          <span>{filteredAuditStaff.length}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={async () => {
                        setIsSpinning(true);
                        await fetchStaffList();
                        setTimeout(() => setIsSpinning(false), 600);
                      }}
                      disabled={loadingList || isSpinning}
                      title="Refresh candidate list"
                      className="h-8 w-8 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-xl shrink-0 transition-all active:scale-90"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${loadingList || isSpinning ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-2 space-y-1 overflow-y-auto flex-1">
                  {filteredAuditStaff.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 italic">
                      No matching audit candidate records.
                    </div>
                  ) : (
                    filteredAuditStaff.map((staff) => {
                      const isSelected = selectedAuditStaffId === staff.id;
                      const isSubmitted = !!(staff.response_submitted || staff.submitted_at);
                      const isApproved = staff.change_request_status === 'Approved';
                      const isRejected = staff.change_request_status === 'Rejected';

                      return (
                        <div
                          key={staff.id}
                          onClick={() => {
                            setSelectedAuditStaffId(staff.id);
                            setEditingAuditStaff(staff);
                          }}
                          className={`py-1.5 px-2.5 rounded-lg cursor-pointer transition text-left flex flex-col gap-0.5 border ${
                            isSelected
                              ? 'bg-blue-600/10 border-blue-500 text-slate-900 dark:text-white'
                              : 'bg-slate-50/50 dark:bg-slate-950/20 border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-900/40 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[11px] font-extrabold truncate max-w-[140px]" title={staff.name}>
                              {staff.name}
                            </span>
                            <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
                              {isSubmitted ? (
                                <span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-250/20">
                                  Submitted
                                </span>
                              ) : (
                                <span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-250/20">
                                  Pending Response
                                </span>
                              )}

                              {isApproved ? (
                                <span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-250/20">
                                  Approved
                                </span>
                              ) : isRejected ? (
                                <span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-250/20">
                                  Rejected
                                </span>
                              ) : (
                                <span className="text-[7px] tracking-tight font-black px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-250/20">
                                  Pending Approval
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-450 dark:text-slate-500 font-mono -mt-0.5">
                            {staff.upf_no}
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>

              {/* Right Detail View Pane */}
              <div className="lg:col-span-2">
                {!editingAuditStaff ? (
                  <Card className="border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-12 text-center rounded-2xl">
                    <CheckCircle2 className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No Staff Member Selected</h3>
                    <p className="text-xs text-slate-400 mt-1">Select a candidate record from the left sidebar to view full details and perform audit verification.</p>
                  </Card>
                ) : (
                  <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-sm overflow-hidden">
                    {/* Header Action Bar */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex justify-end items-center gap-2">
                      {editingAuditStaff.change_request_status === 'Approved' ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={reviewingAction}
                          onClick={() => handleReviewChange(editingAuditStaff.id, 'revoke')}
                          className="bg-red-600 hover:bg-red-900 text-white font-bold h-8 text-[10px] px-3.5 rounded-lg flex items-center gap-1 shadow disabled:opacity-50"
                        >
                          <RefreshCw className="w-4 h-4 text-white" />
                          <span>Revoke Approval</span>
                        </Button>
                      ) : (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            disabled={reviewingAction}
                            onClick={() => handleReviewChange(editingAuditStaff.id, 'approve')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-8 text-[10px] px-3.5 rounded-lg flex items-center gap-1 disabled:opacity-50"
                          >
                            <Check className="w-4 h-4 text-white" />
                            <span>Approve</span>
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            disabled={reviewingAction || editingAuditStaff.change_request_status === 'Rejected'}
                            onClick={() => setRejectionModalStaff(editingAuditStaff)}
                            className="bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-red-600 dark:text-red-400 border border-slate-200 dark:border-slate-855 font-bold h-8 text-[10px] px-3.5 rounded-lg flex items-center gap-1 disabled:opacity-50"
                            title={editingAuditStaff.change_request_status === 'Rejected' ? 'This record has already been rejected' : 'Reject request'}
                          >
                            <X className="w-4 h-4 text-red-600 dark:text-red-400" />
                            <span>{editingAuditStaff.change_request_status === 'Rejected' ? 'Rejected' : 'Reject'}</span>
                          </Button>
                        </>
                      )}
                    </div>

                    <CardContent className="p-6 space-y-6">
                      {/* Requested Changes Banner & Uploaded Proof Document View */}
                      {(editingAuditStaff.requested_designation || editingAuditStaff.requested_appointment_date || editingAuditStaff.proof_document_path) && (
                        <div className="p-4 bg-amber-500/10 border border-amber-300 dark:border-amber-700/50 rounded-xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                              Staff Member Submitted Profile Correction Request
                            </span>
                            {editingAuditStaff.proof_document_path && (
                              <a
                                href={editingAuditStaff.proof_document_path}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-amber-300 dark:border-slate-700 rounded-lg text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5 shadow-xs"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-600" />
                                <span>View Proof Document</span>
                              </a>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                            {editingAuditStaff.requested_designation && (
                              <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-lg border border-amber-200 dark:border-amber-900/40">
                                <span className="text-[10px] uppercase font-bold text-slate-400 block">Requested Designation:</span>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="line-through text-slate-400">{editingAuditStaff.designation}</span>
                                  <span className="font-bold text-blue-600 dark:text-blue-400">→ {editingAuditStaff.requested_designation}</span>
                                </div>
                              </div>
                            )}

                            {editingAuditStaff.requested_appointment_date && (
                              <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-lg border border-amber-200 dark:border-amber-900/40">
                                <span className="text-[10px] uppercase font-bold text-slate-400 block">Requested Appointment Date / Last Promotion Date:</span>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="line-through text-slate-400">
                                    {editingAuditStaff.appointment_date ? formatDateDDMMYYYY(editingAuditStaff.appointment_date) : 'N/A'}
                                  </span>
                                  <span className="font-bold text-blue-600 dark:text-blue-400">
                                    → {formatDateDDMMYYYY(editingAuditStaff.requested_appointment_date)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Display 9 Box Cards Grid + Edit Icon Button per Field */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                            Staff Member Profile & Verification Details
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {/* 1. Staff Member Name */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Staff Member Name</span>
                              <span className="font-bold text-sm text-slate-900 dark:text-white">{editingAuditStaff.name || '-'}</span>
                            </div>
                          </div>

                          {/* 2. UPF Number */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">UPF Number</span>
                              <span className="font-mono font-bold text-xs text-slate-850 dark:text-slate-100">{editingAuditStaff.upf_no || '-'}</span>
                            </div>
                          </div>

                          {/* 3. Faculty / Entity */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Faculty / Entity</span>
                              <span className="font-semibold text-xs text-slate-850 dark:text-slate-200">{editingAuditStaff.faculty || '-'}</span>
                            </div>
                          </div>

                          {/* 4. Designation */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Designation</span>
                              <span className="font-semibold text-xs text-slate-850 dark:text-slate-200">{editingAuditStaff.designation || '-'}</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingFieldModal({ fieldKey: 'designation', fieldLabel: 'Designation', value: editingAuditStaff.designation || '' })}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 rounded-lg shrink-0"
                              title="Edit Designation"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* 5. Appointment Date / Last Promotion Date */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Appointment Date / Last Promotion Date</span>
                              <span className="font-mono font-semibold text-xs text-slate-850 dark:text-slate-200">
                                {editingAuditStaff.appointment_date ? formatDateDDMMYYYY(editingAuditStaff.appointment_date) : 'N/A'}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingFieldModal({
                                fieldKey: 'appointment_date',
                                fieldLabel: 'Appointment Date / Last Promotion Date',
                                value: editingAuditStaff.appointment_date ? new Date(editingAuditStaff.appointment_date).toISOString().split('T')[0] : ''
                              })}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 rounded-lg shrink-0"
                              title="Edit Appointment Date / Last Promotion Date"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* 6. Convocation Attendance */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Convocation Attendance</span>
                              <span className="font-bold text-xs text-slate-850 dark:text-slate-200">
                                {editingAuditStaff.attending_convocation === true ? (
                                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Attending Convocation</span>
                                ) : editingAuditStaff.attending_convocation === false ? (
                                  <span className="text-red-500 font-bold">Not Attending Convocation</span>
                                ) : (
                                  <span className="text-slate-400 italic">Unspecified / Pending Response</span>
                                )}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingFieldModal({
                                fieldKey: 'attending_convocation',
                                fieldLabel: 'Convocation Attendance',
                                value: editingAuditStaff.attending_convocation === true ? 'attending' : editingAuditStaff.attending_convocation === false ? 'not_attending' : 'unspecified'
                              })}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 rounded-lg shrink-0"
                              title="Edit Convocation Attendance"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* 7. Eligible Cloak */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">Eligible Cloak</span>
                              <span className="font-bold text-xs text-slate-850 dark:text-slate-200">{editingAuditStaff.eligible_cloak || 'None'}</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingFieldModal({ fieldKey: 'eligible_cloak', fieldLabel: 'Eligible Cloak', value: editingAuditStaff.eligible_cloak || 'None' })}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 rounded-lg shrink-0"
                              title="Edit Eligible Cloak"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* 8. Session & Procession Allocations */}
                          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between col-span-1 md:col-span-2">
                            <div className="space-y-2 w-full pr-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                  Session & Procession Allocations
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium">
                                  Primary: <strong className="text-slate-700 dark:text-slate-300">{PROCESSIONS.find((p) => p.key === editingAuditStaff.procession)?.label || editingAuditStaff.procession || 'Academic Staff'}</strong>
                                </span>
                              </div>

                              <div className="space-y-2 pt-1">
                                {(() => {
                                  const isChancellorProc = (editingAuditStaff.procession || 'academic_staff') === 'chancellor';
                                  const preferred: number[] = Array.isArray(editingAuditStaff.preferred_sessions) && editingAuditStaff.preferred_sessions.length > 0
                                    ? editingAuditStaff.preferred_sessions.map(Number)
                                    : isChancellorProc
                                    ? activeConvocationSessions
                                    : editingAuditStaff.session_number
                                    ? [Number(editingAuditStaff.session_number)]
                                    : [];

                                  if (preferred.length === 0) {
                                    return (
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-slate-400 italic">No convocation sessions selected</span>
                                        {renderProcessionBadge(editingAuditStaff.procession || 'academic_staff')}
                                      </div>
                                    );
                                  }

                                  return (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {preferred.map((sessNum) => {
                                        const sessProc = editingAuditStaff.session_seating?.[String(sessNum)]?.procession || editingAuditStaff.procession || 'academic_staff';
                                        return (
                                          <div key={sessNum} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                                            <div className="flex items-center gap-2">
                                              <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 font-bold text-[10px]">
                                                Session {sessNum}
                                              </Badge>
                                            </div>
                                            <div>
                                              {renderProcessionBadge(sessProc)}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const isChancellorProc = (editingAuditStaff.procession || 'academic_staff') === 'chancellor';
                                const initialPreferred = Array.isArray(editingAuditStaff.preferred_sessions) && editingAuditStaff.preferred_sessions.length > 0
                                  ? editingAuditStaff.preferred_sessions.map(Number)
                                  : isChancellorProc
                                  ? activeConvocationSessions
                                  : editingAuditStaff.session_number ? [Number(editingAuditStaff.session_number)] : [];

                                const initialSeating = typeof editingAuditStaff.session_seating === 'object' && editingAuditStaff.session_seating !== null
                                  ? { ...editingAuditStaff.session_seating }
                                  : {};

                                setEditingFieldModal({
                                  fieldKey: 'session_allocations',
                                  fieldLabel: 'Session & Procession Allocations',
                                  value: {
                                    preferred_sessions: initialPreferred,
                                    session_seating: initialSeating,
                                    procession: editingAuditStaff.procession || 'academic_staff',
                                  }
                                });
                              }}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 rounded-lg shrink-0 mt-0.5"
                              title="Edit Session & Procession Allocations"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Modal for Editing Single Field */}
            {editingFieldModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Edit {editingFieldModal.fieldLabel}</span>
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500">
                      Modify {editingFieldModal.fieldLabel} for {editingAuditStaff?.name} (UPF: {editingAuditStaff?.upf_no}).
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-5 space-y-4">
                    {editingFieldModal.fieldKey === 'name' && (
                      <Input
                        value={editingFieldModal.value}
                        onChange={(e) => setEditingFieldModal({ ...editingFieldModal, value: e.target.value })}
                        placeholder="Enter Staff Member Name"
                        className="h-10 text-xs"
                      />
                    )}

                    {editingFieldModal.fieldKey === 'upf_no' && (
                      <Input
                        value={editingFieldModal.value}
                        onChange={(e) => setEditingFieldModal({ ...editingFieldModal, value: e.target.value })}
                        placeholder="Enter UPF Number"
                        className="h-10 text-xs font-mono"
                      />
                    )}

                    {editingFieldModal.fieldKey === 'faculty' && (
                      <select
                        value={editingFieldModal.value}
                        onChange={(e) => setEditingFieldModal({ ...editingFieldModal, value: e.target.value })}
                        className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs font-medium"
                      >
                        <option value="">-- Select Faculty / Entity --</option>
                        {faculties.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    )}

                    {editingFieldModal.fieldKey === 'designation' && (
                      <DesignationSelect
                        value={editingFieldModal.value}
                        onChange={(val) => setEditingFieldModal({ ...editingFieldModal, value: val })}
                        designations={designationPositions}
                      />
                    )}

                    {editingFieldModal.fieldKey === 'appointment_date' && (
                      <div className="space-y-1">
                        <Label className="text-[10px] text-slate-500 uppercase font-bold">Select Date</Label>
                        <Input
                          type="date"
                          value={editingFieldModal.value}
                          onChange={(e) => setEditingFieldModal({ ...editingFieldModal, value: e.target.value })}
                          className="h-10 text-xs font-mono"
                        />
                      </div>
                    )}

                    {editingFieldModal.fieldKey === 'attending_convocation' && (
                      <select
                        value={editingFieldModal.value}
                        onChange={(e) => setEditingFieldModal({ ...editingFieldModal, value: e.target.value })}
                        className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs font-semibold"
                      >
                        <option value="unspecified">Unspecified / Pending Response</option>
                        <option value="attending">Attending Convocation</option>
                        <option value="not_attending">Not Attending Convocation</option>
                      </select>
                    )}

                    {editingFieldModal.fieldKey === 'eligible_cloak' && (
                      <select
                        value={editingFieldModal.value}
                        onChange={(e) => setEditingFieldModal({ ...editingFieldModal, value: e.target.value })}
                        className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs font-medium"
                      >
                        <option value="None">None</option>
                        <option value="Ceremonial">Ceremonial</option>
                        <option value="Master">Master</option>
                        <option value="Bachelor">Bachelor</option>
                        <option value="Doctoral / PhD">Doctoral / PhD</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Certificate">Certificate</option>
                      </select>
                    )}

                    {(editingFieldModal.fieldKey === 'session_allocations' || editingFieldModal.fieldKey === 'preferred_sessions') && (
                      <div className="space-y-4">
                        <div className="p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 text-[11px] text-blue-800 dark:text-blue-300">
                          Select active convocation sessions and assign the procession group for each session.
                        </div>

                        <div className="space-y-3">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Active Convocation Sessions & Processions
                          </Label>

                          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                            {activeConvocationSessions.map((sNum) => {
                              const isChancellorProc = (editingAuditStaff?.procession || 'academic_staff') === 'chancellor';
                              const defaultPref = isChancellorProc ? activeConvocationSessions : (editingAuditStaff?.session_number ? [Number(editingAuditStaff.session_number)] : []);

                              const valObj = typeof editingFieldModal.value === 'object' && editingFieldModal.value !== null && 'preferred_sessions' in editingFieldModal.value
                                ? editingFieldModal.value
                                : {
                                    preferred_sessions: Array.isArray(editingFieldModal.value) ? editingFieldModal.value.map(Number) : defaultPref,
                                    session_seating: typeof editingAuditStaff?.session_seating === 'object' && editingAuditStaff?.session_seating !== null ? editingAuditStaff.session_seating : {},
                                    procession: editingAuditStaff?.procession || 'academic_staff',
                                  };

                              const selectedList: number[] = Array.isArray(valObj.preferred_sessions) ? valObj.preferred_sessions.map(Number) : [];
                              const isChecked = selectedList.includes(sNum);
                              const currentSeating = valObj.session_seating || {};
                              const sessionProc = currentSeating[String(sNum)]?.procession || valObj.procession || 'academic_staff';

                              return (
                                <div key={sNum} className={`p-3 rounded-xl border transition-all ${isChecked ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/60' : 'bg-slate-50/40 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800'}`}>
                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={(e) => {
                                          let nextList: number[];
                                          if (e.target.checked) {
                                            nextList = Array.from(new Set([...selectedList, sNum])).sort((a, b) => a - b);
                                          } else {
                                            nextList = selectedList.filter((n) => n !== sNum);
                                          }

                                          const updatedSeating = { ...currentSeating };
                                          if (e.target.checked) {
                                            updatedSeating[String(sNum)] = {
                                              ...(updatedSeating[String(sNum)] || {}),
                                              session_number: sNum,
                                              procession: sessionProc,
                                            };
                                          } else {
                                            delete updatedSeating[String(sNum)];
                                          }

                                          const primaryProc = nextList.length > 0 ? (updatedSeating[String(nextList[0])]?.procession || valObj.procession) : valObj.procession;

                                          setEditingFieldModal({
                                            ...editingFieldModal,
                                            value: {
                                              preferred_sessions: nextList,
                                              session_seating: updatedSeating,
                                              procession: updatedSeating[String(selectedList[0])]?.procession || valObj.procession,
                                            }
                                          });
                                        }}
                                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                                      />
                                      <span>Session {sNum}</span>
                                    </label>

                                    {isChecked && (
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] uppercase font-bold text-slate-400">Procession:</span>
                                        <select
                                          value={sessionProc}
                                          onChange={(e) => {
                                            const newProc = e.target.value;
                                            const updatedSeating = {
                                              ...currentSeating,
                                              [String(sNum)]: {
                                                ...(currentSeating[String(sNum)] || {}),
                                                session_number: sNum,
                                                procession: newProc,
                                              }
                                            };
                                            selectedList.forEach((sn) => {
                                               const existingP = updatedSeating[String(sn)]?.procession || valObj.procession || editingAuditStaff?.procession || 'academic_staff';
                                               updatedSeating[String(sn)] = {
                                                 ...(updatedSeating[String(sn)] || {}),
                                                 session_number: sn,
                                                 procession: sn === sNum ? newProc : existingP,
                                               };
                                             });
                                            setEditingFieldModal({
                                              ...editingFieldModal,
                                              value: {
                                                ...valObj,
                                                session_seating: updatedSeating,
                                                procession: updatedSeating[String(selectedList[0])]?.procession || valObj.procession,
                                              }
                                            });
                                          }}
                                          className="h-8 px-2.5 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        >
                                          {PROCESSIONS.map((p) => (
                                            <option key={p.key} value={p.key}>
                                              {p.label}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setEditingFieldModal(null)}
                        className="text-slate-500 hover:text-slate-800 text-xs font-semibold h-9 rounded-lg"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          let parsedValue: any = editingFieldModal.value;
                          if (editingFieldModal.fieldKey === 'attending_convocation') {
                            parsedValue = editingFieldModal.value === 'attending' ? true : editingFieldModal.value === 'not_attending' ? false : null;
                          }
                          handleSaveSingleAuditField(editingFieldModal.fieldKey, editingFieldModal.fieldLabel, parsedValue);
                        }}
                        disabled={savingAuditEdit}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs rounded-lg px-4 shadow"
                      >
                        Save & Confirm
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Rejection popup prompt */}
            {rejectionModalStaff && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md mx-6 rounded-2xl relative shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-sm font-bold text-slate-955 dark:text-white uppercase tracking-wider">
                      Provide Rejection Feedback
                    </CardTitle>
                    <CardDescription className="text-[10px] text-slate-500 dark:text-slate-400">
                      Explain the reason for rejecting {rejectionModalStaff.name}'s change request.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="rejReason" className="sr-only">
                        Rejection Reason
                      </Label>
                      <Input
                        id="rejReason"
                        type="text"
                        required
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g. Attached document is illegible or missing official signature."
                        className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs rounded-lg h-10"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setRejectionModalStaff(null);
                          setRejectionReason('');
                        }}
                        className="text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-semibold"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        onClick={() => handleReviewChange(rejectionModalStaff.id, 'reject', rejectionReason)}
                        disabled={!rejectionReason || reviewingAction}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold h-9 text-xs rounded-lg px-4"
                      >
                        Reject & Unlock
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* SubTab 5: Seating Allocation */}
      {subTab === 'seating' && (
        <div className="space-y-6">
          {/* Top Session & Action Bar */}
          <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm">
            <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-base font-bold text-slate-955 dark:text-white flex items-center gap-1.5">
                  <span>Seating Allocation</span>
                  <InfoTooltip content="Manage and assign convocation procession seat order numbers to registered academic staff members per session." />
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Select convocation session, adjust procession rank order, and assign seat numbers across all 6 procession cards.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Session:</Label>
                  <select
                    value={selectedSeatingSession}
                    onChange={(e) => setSelectedSeatingSession(parseInt(e.target.value, 10))}
                    className="h-9 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs font-bold"
                  >
                    {activeConvocationSessions.map((sNum) => (
                      <option key={sNum} value={sNum}>
                        Session {sNum}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  type="button"
                  size="sm"
                  disabled={savingSeating || seatingStaffList.length === 0}
                  onClick={handleSaveSeating}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
                >
                  {savingSeating ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                  Save Seating Order ({seatingStaffList.length})
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* 6 Procession Cards */}
          <div className="space-y-6">
            {PROCESSIONS.map((proc) => {
              const members = seatingStaffList.filter((s) => {
                const sessProc = s.session_seating?.[String(selectedSeatingSession)]?.procession || s.procession || 'academic_staff';
                return sessProc === proc.key;
              });
              const prefix = processionPrefixes[proc.key] || proc.defaultPrefix;

              const moveSeatingItemInProc = (staffId: string, direction: 'up' | 'down') => {
                const subIdx = members.findIndex((s) => s.id === staffId);
                if (subIdx === -1) return;
                const targetSubIdx = direction === 'up' ? subIdx - 1 : subIdx + 1;
                if (targetSubIdx < 0 || targetSubIdx >= members.length) return;

                const idA = members[subIdx].id;
                const idB = members[targetSubIdx].id;
                const globalIdxA = seatingStaffList.findIndex((s) => s.id === idA);
                const globalIdxB = seatingStaffList.findIndex((s) => s.id === idB);
                if (globalIdxA === -1 || globalIdxB === -1) return;

                const newItems = [...seatingStaffList];
                const temp = newItems[globalIdxA];
                newItems[globalIdxA] = newItems[globalIdxB];
                newItems[globalIdxB] = temp;
                setSeatingStaffList(newItems);
              };

              return (
                <Card key={proc.key} className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 backdrop-blur-md rounded-2xl shadow-sm overflow-hidden">
                  <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                    <div>
                      <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{proc.label}</span>
                        <Badge variant="outline" className="text-[10px] font-mono bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800 font-bold">
                          {members.length} {members.length === 1 ? 'Member' : 'Members'}
                        </Badge>
                      </CardTitle>
                      <CardDescription className="text-[10px] text-slate-500 mt-0.5">
                        {proc.stageOnly
                          ? 'Permanently seated on Stage'
                          : 'Stage seated by default with Audience overflow support'}
                      </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Search Bar inside Procession Card */}
                      <div className="relative w-full sm:w-56">
                        <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                        <Input
                          type="text"
                          placeholder={`Search ${proc.label}...`}
                          value={procSearchQueries[proc.key] || ''}
                          onChange={(e) => setProcSearchQueries(prev => ({ ...prev, [proc.key]: e.target.value }))}
                          className="pl-8 h-7 text-xs bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-lg"
                        />
                      </div>

                      {/* Customizable Unified Prefix Input */}
                      <div className="flex items-center gap-2">
                        <Label className="text-[10px] font-bold uppercase text-slate-500 shrink-0">
                          Seat Prefix:
                        </Label>
                        <Input
                          type="text"
                          value={prefix}
                          onChange={(e) => handlePrefixChange(proc.key, e.target.value)}
                          className="w-24 h-7 text-xs font-mono font-bold text-center bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-lg"
                          placeholder={proc.defaultPrefix}
                          title="Custom seat number prefix for this procession (applies unifiedly to all sessions)"
                        />
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-3">
                    {(() => {
                      const procQuery = (procSearchQueries[proc.key] || '').toLowerCase().trim();
                      const displayedMembers = procQuery
                        ? members.filter((m) =>
                            (m.name || '').toLowerCase().includes(procQuery) ||
                            (m.upf_no || '').toLowerCase().includes(procQuery) ||
                            (m.designation || '').toLowerCase().includes(procQuery) ||
                            (m.faculty || '').toLowerCase().includes(procQuery)
                          )
                        : members;

                      if (members.length === 0) {
                        return (
                          <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500 italic border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                            No registered members for {proc.label} in Session {selectedSeatingSession}.
                          </div>
                        );
                      }

                      if (displayedMembers.length === 0) {
                        return (
                          <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500 italic border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                            No members matching "{procSearchQueries[proc.key]}" in {proc.label}.
                          </div>
                        );
                      }

                      return (
                        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                          <Table className="text-xs">
                            <TableHeader className="bg-slate-50 dark:bg-slate-900">
                              <TableRow>
                                <TableHead className="w-24">Seat #</TableHead>
                                <TableHead className="w-20">Re-order</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Designation</TableHead>
                                <TableHead className="whitespace-nowrap">Date</TableHead>
                                <TableHead>Faculty / Entity</TableHead>
                                <TableHead>Seating Location</TableHead>
                                <TableHead>Eligible Cloak</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {displayedMembers.map((staff, subIdx) => {
                              const isAudience = staff.seating_location === 'audience';
                              const seatNoStr = `${prefix}${subIdx + 1}`;

                              return (
                                  <TableRow
                                    key={staff.id}
                                    draggable={!savingSeating}
                                    onDragStart={(e) => handleStaffDragStart(e, proc.key, subIdx)}
                                    onDragOver={handleStaffDragOver}
                                    onDragEnd={handleStaffDragEnd}
                                    onDrop={(e) => handleStaffDrop(e, proc.key, subIdx)}
                                    className={`transition-colors ${isAudience ? "bg-amber-50/40 dark:bg-amber-950/10" : ""} ${
                                      draggedSeatingStaff?.procKey === proc.key && draggedSeatingStaff?.subIdx === subIdx
                                        ? "opacity-40 border-dashed border-blue-500"
                                        : ""
                                    }`}
                                  >
                                    <TableCell className="font-mono font-bold text-xs whitespace-nowrap">
                                      <span className={isAudience ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400"}>
                                        {seatNoStr} {isAudience ? '(Audience)' : ''}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-1">
                                        <div className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 shrink-0" title="Drag to reorder member rank">
                                          <GripVertical className="h-4 w-4" />
                                        </div>
                                        <div className="flex items-center gap-0.5">
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            disabled={subIdx === 0 || savingSeating}
                                            onClick={() => moveSeatingItemInProc(staff.id, 'up')}
                                            className="h-6 w-6 text-slate-600 hover:text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md disabled:opacity-20 transition"
                                            title="Move Member Up"
                                          >
                                            <ChevronUp className="h-3.5 w-3.5" />
                                          </Button>
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            disabled={subIdx === members.length - 1 || savingSeating}
                                            onClick={() => moveSeatingItemInProc(staff.id, 'down')}
                                            className="h-6 w-6 text-slate-600 hover:text-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md disabled:opacity-20 transition"
                                            title="Move Member Down"
                                          >
                                            <ChevronDown className="h-3.5 w-3.5" />
                                          </Button>
                                        </div>
                                      </div>
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-900 dark:text-white">
                                      {staff.name}
                                    </TableCell>
                                    <TableCell>{staff.designation}</TableCell>
                                    <TableCell className="whitespace-nowrap font-mono text-xs text-slate-700 dark:text-slate-300">
                                      {staff.appointment_date
                                        ? formatDateDDMMYYYY(staff.appointment_date)
                                        : <span className="text-slate-400 italic text-[11px]">N/A</span>}
                                    </TableCell>
                                    <TableCell>{staff.faculty || <span className="text-slate-400 italic">N/A</span>}</TableCell>
                                    <TableCell>
                                      {proc.stageOnly ? (
                                        <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700 font-bold text-[9.5px]">
                                          Stage
                                        </Badge>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const nextLocation = isAudience ? 'stage' : 'audience';
                                            setSeatingStaffList((prev) =>
                                              prev.map((s) => (s.id === staff.id ? { ...s, seating_location: nextLocation } : s))
                                            );
                                            setStaffList((prev) =>
                                              prev.map((s) => (s.id === staff.id ? { ...s, seating_location: nextLocation } : s))
                                            );
                                          }}
                                          className={`px-2 py-0.5 rounded text-[9.5px] font-bold border transition flex items-center gap-1 ${
                                            isAudience
                                              ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700'
                                              : 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700'
                                          }`}
                                          title="Click to toggle between Stage and Audience seating for hall capacity overflow management"
                                        >
                                          <span>{isAudience ? 'Audience' : 'Stage'}</span>
                                          <span className="text-[8px] opacity-75">(Toggle)</span>
                                        </button>
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      <Badge variant="outline" className="text-[10px] font-bold bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700">
                                        {proc.key === 'chancellor' ? 'Ceremonial' : (staff.eligible_cloak || 'None')}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <div className="flex items-center justify-end gap-1.5">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => {
                                            showConfirm(
                                              'Remove Member from Session',
                                              `Are you sure you want to remove "${staff.name}" from Session ${selectedSeatingSession}'s seating allocation? This edit will apply only to Session ${selectedSeatingSession}.`,
                                              async () => {
                                                try {
                                                  const res = await fetch('/api/admin/academic-staff/seating/exclude-chancellor', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({
                                                      staffId: staff.id,
                                                      sessionNumber: selectedSeatingSession,
                                                      action: 'exclude',
                                                    }),
                                                  });
                                                  const json = await res.json();
                                                  if (json.success) {
                                                    triggerAlert(true, json.message);
                                                    fetchStaffList();
                                                  } else {
                                                    triggerAlert(false, json.error || 'Failed to remove member from session.');
                                                  }
                                                } catch (err: any) {
                                                  triggerAlert(false, err.message || 'Error removing member from session.');
                                                }
                                              },
                                              'Remove from Session',
                                              'danger'
                                            );
                                          }}
                                          className="h-7 px-2 text-[11px] font-bold text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50 rounded-lg flex items-center gap-1 transition"
                                          title={`Remove ${staff.name} from Session ${selectedSeatingSession} seating allocation`}
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                          <span>Remove</span>
                                        </Button>
                                      </div>
                                    </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    );
                  })()}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal: Edit Seating Allocation Member Details */}
      {editingSeatingMember && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <Card className="max-w-md w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Edit className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span>Edit Staff Details (Seating Allocation)</span>
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Change designation, appointment date / last promotion date, and eligible cloak for {editingSeatingMember.name} (UPF: {editingSeatingMember.upf_no}).
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSeatingMember(null)}
                  className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <form onSubmit={handleSaveSeatingMemberEdit}>
              <CardContent className="space-y-4 pt-4 text-xs mb-9">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Designation
                  </Label>
                  <DesignationSelect
                    required
                    value={seatingMemberDesignation}
                    onChange={(val) => setSeatingMemberDesignation(val)}
                    designations={designationPositions}
                    placeholder="Select Designation"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Appointment Date / Last Promotion Date
                  </Label>
                  <Input
                    type="date"
                    required
                    value={seatingMemberApptDate}
                    onChange={(e) => setSeatingMemberApptDate(e.target.value)}
                    className="h-9 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">
                    Eligible Cloak
                  </Label>
                  <select
                    value={seatingMemberCloak}
                    onChange={(e) => setSeatingMemberCloak(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Ceremonial">Ceremonial</option>
                    <option value="Ph.D">Ph.D</option>
                    <option value="Master">Master</option>
                    <option value="PG Diploma">PG Diploma</option>
                    <option value="Bachelor Degree">Bachelor Degree</option>
                    <option value="None">None</option>
                  </select>
                </div>
              </CardContent>
              <CardFooter className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setEditingSeatingMember(null)}
                  className="text-xs text-slate-500 hover:text-slate-700 font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingSeatingMember}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                >
                  {savingSeatingMember ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                   Commit Changes
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      {/* Manual Add Staff Modal */}
      {showManualAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <Card className="max-w-xl w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl overflow-hidden my-8">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span>Add Academic Staff Member Manually</span>
                    <InfoTooltip content="Manually onboard individual academic staff members into the convocation registry when bulk Excel import is not applicable." />
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Enter required details to manually onboard a new academic staff member into the convocation registry.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowManualAddModal(false)}
                  className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <form onSubmit={handleSaveManualStaff}>
              <CardContent className="space-y-4 pt-4 text-xs">
                {manualStaffError && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-800 dark:text-red-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{manualStaffError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">
                      Procession Assignment
                    </Label>
                    <select
                      value={manualStaffData.procession}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, procession: e.target.value as any })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-white px-2.5 py-1.5 rounded-lg h-9"
                    >
                      {PROCESSIONS.map((proc) => (
                        <option key={proc.key} value={proc.key}>{proc.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Full Name
                    </Label>
                    <Input
                      required
                      value={manualStaffData.name}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, name: e.target.value })}
                      placeholder="e.g. Prof. A. B. Perera"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      UPF Number
                    </Label>
                    <Input
                      required
                      value={manualStaffData.upf_no}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, upf_no: e.target.value })}
                      placeholder="e.g. UPF/2026/042"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      NIC Number
                    </Label>
                    <Input
                      required
                      value={manualStaffData.nic_no}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, nic_no: e.target.value })}
                      placeholder="e.g. 198012345678"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Email Address
                    </Label>
                    <Input
                      type="email"
                      required
                      value={manualStaffData.email}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, email: e.target.value })}
                      placeholder="e.g. abperera@univ.ac.lk"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Designation
                    </Label>
                    <DesignationSelect
                      required
                      value={manualStaffData.designation}
                      onChange={(val) => setManualStaffData({ ...manualStaffData, designation: val })}
                      designations={designationPositions}
                      placeholder="Select Designation"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Faculty / Entity (Optional)
                    </Label>
                    <select
                      value={manualStaffData.faculty}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, faculty: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-9 font-semibold"
                    >
                      <option value="-">- (None / Not Applicable)</option>
                      <option value="University Officers & Council">University Officers & Council</option>
                      {faculties.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Appointment Date / Last Promotion Date
                    </Label>
                    <Input
                      type="date"
                      value={manualStaffData.appointment_date}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, appointment_date: e.target.value })}
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Contact Phone Number
                    </Label>
                    <Input
                      value={manualStaffData.contact_no}
                      onChange={(e) => setManualStaffData({ ...manualStaffData, contact_no: e.target.value })}
                      placeholder="e.g. 0712345678"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9 font-mono"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 bg-slate-50/50 dark:bg-slate-900/50">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowManualAddModal(false)}
                  className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submittingManualStaff}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
                >
                  {submittingManualStaff ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                  Add Staff Member
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      {/* Edit Staff Member Modal */}
      {editingStaff && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <Card className="max-w-xl w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl overflow-hidden my-8">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Edit className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span>Edit Academic Staff Record</span>
                    <InfoTooltip content="Modify academic staff member details, UPF, NIC, email, designation, or faculty in the registry." />
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Update details for staff member {editingStaff.name} ({editingStaff.upf_no}).
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingStaff(null)}
                  className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <form onSubmit={handleSaveEditedStaff}>
              <CardContent className="space-y-4 pt-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">
                      Procession Assignment
                    </Label>
                    <select
                      value={editingStaff.procession || 'academic_staff'}
                      onChange={(e) => setEditingStaff({ ...editingStaff, procession: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-white px-2.5 py-1.5 rounded-lg h-9"
                    >
                      {PROCESSIONS.map((proc) => (
                        <option key={proc.key} value={proc.key}>{proc.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Full Name
                    </Label>
                    <Input
                      required
                      value={editingStaff.name || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                      placeholder="e.g. Prof. A. B. Perera"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      UPF Number
                    </Label>
                    <Input
                      required
                      value={editingStaff.upf_no || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, upf_no: e.target.value })}
                      placeholder="e.g. UPF/2026/042"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      NIC Number
                    </Label>
                    <Input
                      required
                      value={editingStaff.nic_no || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, nic_no: e.target.value })}
                      placeholder="e.g. 198012345678"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Email Address
                    </Label>
                    <Input
                      type="email"
                      required
                      value={editingStaff.email || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                      placeholder="e.g. abperera@univ.ac.lk"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Designation
                    </Label>
                    <DesignationSelect
                      required
                      value={editingStaff.designation || ''}
                      onChange={(val) => setEditingStaff({ ...editingStaff, designation: val })}
                      designations={designationPositions}
                      placeholder="Select Designation"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Faculty / Entity (Optional)
                    </Label>
                    <select
                      value={editingStaff.faculty || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, faculty: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none h-9 font-semibold"
                    >
                      <option value="-">- (None / Not Applicable)</option>
                      <option value="University Officers & Council">University Officers & Council</option>
                      {faculties.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Appointment Date / Last Promotion Date
                    </Label>
                    <Input
                      type="date"
                      required
                      value={
                        editingStaff.appointment_date
                          ? String(editingStaff.appointment_date).split('T')[0]
                          : ''
                      }
                      onChange={(e) => setEditingStaff({ ...editingStaff, appointment_date: e.target.value })}
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                      Contact Phone Number
                    </Label>
                    <Input
                      value={editingStaff.contact_no || ''}
                      onChange={(e) => setEditingStaff({ ...editingStaff, contact_no: e.target.value })}
                      placeholder="e.g. 0712345678"
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs h-9 font-mono"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 bg-slate-50/50 dark:bg-slate-900/50">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingStaff(null)}
                  className="h-9 rounded-xl text-xs font-bold px-4 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={savingEditStaff}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
                >
                  {savingEditStaff ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      {/* Staff Staging Validation Pop-up Modal */}
      {showStagingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-900 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Upload className="h-5 w-5 text-blue-600" />
                  Staff Ingestion Validation Preview
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review parsed academic staff records and resolve any validation conflicts prior to production database commit.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowStagingModal(false)}
                className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              {renderStaffStagingGrid(true)}
            </div>
          </div>
        </div>
      )}

      {/* Fallback Floating Toast Container */}
      {!onAlert && (
        <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
          {internalSuccessMsg && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-emerald-500/20 dark:border-emerald-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full max-w-sm pointer-events-auto animate-in slide-in-from-top-4 duration-300">
              <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20">
                <Check className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-0.5">
                <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">
                  Success
                </h4>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug">
                  {internalSuccessMsg}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInternalSuccessMsg(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {internalErrorMsg && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-500/20 dark:border-red-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full max-w-sm pointer-events-auto animate-in slide-in-from-top-4 duration-300">
              <div className="p-1.5 bg-red-500/10 text-red-655 dark:text-red-400 rounded-lg border border-red-500/20">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-0.5">
                <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">
                  Error
                </h4>
                <p className="text-xs font-semibold text-slate-655 dark:text-red-450 leading-snug whitespace-pre-wrap">
                  {internalErrorMsg}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInternalErrorMsg(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal: Manage Master Designation Positions */}
      {showManageDesignationsModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <Card className="max-w-2xl w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl overflow-hidden my-8">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span>Manage Master Designation Positions</span>
                    <InfoTooltip content="Add or remove standard position titles available in designation dropdowns across staff management and staff portal." />
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Add new positions or remove unused titles from the master designation dropdown list.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowManageDesignationsModal(false)}
                  className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-4 text-xs">
              <form onSubmit={handleAddDesignationPosition} className="flex gap-2">
                <Input
                  value={newPositionInput}
                  onChange={(e) => setNewPositionInput(e.target.value)}
                  placeholder="Type new position name (e.g. Visiting Senior Fellow)..."
                  className="h-9 text-xs flex-1 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                />
                <Button
                  type="submit"
                  disabled={savingPosition || !newPositionInput.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs px-4 rounded-xl flex items-center gap-1 shrink-0"
                >
                  {savingPosition ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Plus className="w-3.5 h-3.5" />}
                  Add Position
                </Button>
              </form>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/50 dark:bg-slate-950/50 max-h-[350px] overflow-y-auto space-y-2">
                <div className="text-[10px] uppercase font-bold text-slate-500 mb-2">
                  Active Master Positions ({designationPositions.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {designationPositions.map((pos) => (
                    <div
                      key={pos}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-2xs group"
                    >
                      <span>{pos}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDesignationPosition(pos)}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition rounded p-0.5 ml-1"
                        title={`Remove "${pos}" from dropdown list`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>

            <CardFooter className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
              <Button
                type="button"
                onClick={() => setShowManageDesignationsModal(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
              >
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Modal: Manage Master Faculties & Entities */}
      {showManageFacultiesModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <Card className="max-w-2xl w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl overflow-hidden my-8">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span>Manage Master Faculties & Organizational Entities</span>
                    <InfoTooltip content="Add or remove faculties and organizational entities available across candidate registration, degrees, and academic staff registry." />
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-1">
                    Add new faculties/entities or remove unused ones from master dropdown lists.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowManageFacultiesModal(false)}
                  className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-4 text-xs">
              <form onSubmit={handleAddFaculty} className="flex gap-2">
                <Input
                  value={newFacultyInput}
                  onChange={(e) => setNewFacultyInput(e.target.value)}
                  placeholder="Type new faculty or entity name (e.g. Faculty of Graduate Studies)..."
                  className="h-9 text-xs flex-1 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                />
                <Button
                  type="submit"
                  disabled={savingFaculty || !newFacultyInput.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-9 text-xs px-4 rounded-xl flex items-center gap-1 shrink-0"
                >
                  {savingFaculty ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Plus className="w-3.5 h-3.5" />}
                  Add Entity / Faculty
                </Button>
              </form>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/50 dark:bg-slate-950/50 max-h-[350px] overflow-y-auto space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500">
                    Active Faculties / Entities ({facultyItems.length})
                  </span>
                  {loadingFaculties && <Loader2 className="w-3 h-3 animate-spin text-purple-600" />}
                </div>
                <div className="flex flex-wrap gap-2">
                  {facultyItems.map((fac) => (
                    <div
                      key={fac.id || fac.name}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-2xs group"
                    >
                      <span>{fac.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFaculty(fac.id, fac.name)}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition rounded p-0.5 ml-1"
                        title={`Remove "${fac.name}" from dropdown list`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>

            <CardFooter className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
              <Button
                type="button"
                onClick={() => setShowManageFacultiesModal(false)}
               className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 rounded-xl flex items-center gap-1.5 shadow shadow-blue-500/20"
              >
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Fallback Confirm Dialog Modal */}
      {!onConfirm && internalConfirmDialog && internalConfirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md mx-6 rounded-2xl relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider">
                {internalConfirmDialog.title}
              </CardTitle>
              <CardDescription className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {internalConfirmDialog.message}
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-end gap-2 p-6 pt-0 border-none bg-transparent">
              <Button
                variant="ghost"
                onClick={() => setInternalConfirmDialog(null)}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-white text-xs font-bold"
              >
                Cancel
              </Button>
              <Button
                onClick={internalConfirmDialog.onConfirm}
                className={
                  internalConfirmDialog.confirmVariant === "danger"
                    ? "bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg px-4 h-9 shadow"
                    : "bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg px-4 h-9 shadow"
                }
              >
                {internalConfirmDialog.confirmLabel || "Confirm"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
