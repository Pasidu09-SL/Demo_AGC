'use client';

import { demoFetch as fetch } from "@/demo";
import React, { useEffect, useState, useRef, useTransition } from 'react';
import {
  Search,
  X,
  ArrowRight,
  User,
  ShieldCheck,
  FileText,
  Settings,
  Award,
  Users,
  Layers,
  Mail,
  Loader2,
  Calendar,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export interface CommandPaletteTabItem {
  id: string;
  label: string;
  category: string;
  icon: React.ReactNode;
  description?: string;
  keywords?: string[];
}

export interface CommandPaletteActionItem {
  id: string;
  label: string;
  category: string;
  icon: React.ReactNode;
  description?: string;
  onExecute: () => void;
}

export interface StudentSearchResult {
  id: string;
  name_with_initials: string;
  full_name: string;
  registration_no: string;
  index_no?: string;
  nic_no?: string;
  faculty: string;
  verification_status: string;
  attending_convocation: boolean | null;
  session_number?: number;
  degree_code?: string;
  degree_name?: string;
}

export interface StaffSearchResult {
  id: string;
  name: string;
  upf_no: string;
  nic_no?: string;
  email: string;
  designation: string;
  faculty: string;
  change_request_status?: string;
  response_submitted?: boolean;
  attending_convocation?: boolean | null;
  session_number?: number;
  seat_number?: number;
}

export interface DegreeSearchResult {
  id: string;
  code: string;
  name_en: string;
  faculty: string;
  degree_no: number;
  type: string;
}

export interface SessionSearchResult {
  id: string;
  session_number: number;
  session_name: string;
  session_date?: string;
  session_time?: string;
  faculty_1?: string;
  faculty_2?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: CommandPaletteTabItem[];
  onSelectTab: (tabId: string) => void;
  actions?: CommandPaletteActionItem[];
  onSelectStudent?: (studentId: string) => void;
  onSelectStaff?: (staffId: string) => void;
  onSelectDegree?: (degreeId: string, degreeCode: string) => void;
  onSelectSession?: (sessionId: string, sessionNum: number) => void;
}

type CategoryFilter = 'all' | 'sections' | 'students' | 'staff' | 'degrees' | 'sessions' | 'actions';

export function CommandPalette({
  isOpen,
  onClose,
  tabs,
  onSelectTab,
  actions = [],
  onSelectStudent,
  onSelectStaff,
  onSelectDegree,
  onSelectSession,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [studentResults, setStudentResults] = useState<StudentSearchResult[]>([]);
  const [staffResults, setStaffResults] = useState<StaffSearchResult[]>([]);
  const [degreeResults, setDegreeResults] = useState<DegreeSearchResult[]>([]);
  const [sessionResults, setSessionResults] = useState<SessionSearchResult[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced API Search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setStudentResults([]);
      setStaffResults([]);
      setDegreeResults([]);
      setSessionResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setStudentResults(json.students || []);
            setStaffResults(json.staff || []);
            setDegreeResults(json.degrees || []);
            setSessionResults(json.sessions || []);
          }
        }
      } catch (err) {
        console.error('CommandPalette search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 180);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query]);

  // Filter tabs
  const filteredTabs = tabs.filter((tab) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const matchLabel = tab.label.toLowerCase().includes(q);
    const matchCategory = tab.category.toLowerCase().includes(q);
    const matchDesc = tab.description ? tab.description.toLowerCase().includes(q) : false;
    const matchKw = tab.keywords ? tab.keywords.some((k) => k.toLowerCase().includes(q)) : false;
    return matchLabel || matchCategory || matchDesc || matchKw;
  });

  // Filter actions
  const filteredActions = actions.filter((act) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const matchLabel = act.label.toLowerCase().includes(q);
    const matchCategory = act.category.toLowerCase().includes(q);
    const matchDesc = act.description ? act.description.toLowerCase().includes(q) : false;
    return matchLabel || matchCategory || matchDesc;
  });

  // Apply Category Filter Chips
  const visibleTabs = activeCategory === 'all' || activeCategory === 'sections' ? filteredTabs : [];
  const visibleActions = activeCategory === 'all' || activeCategory === 'actions' ? filteredActions : [];
  const visibleStudents = activeCategory === 'all' || activeCategory === 'students' ? studentResults : [];
  const visibleStaff = activeCategory === 'all' || activeCategory === 'staff' ? staffResults : [];
  const visibleDegrees = activeCategory === 'all' || activeCategory === 'degrees' ? degreeResults : [];
  const visibleSessions = activeCategory === 'all' || activeCategory === 'sessions' ? sessionResults : [];

  // Build ordered flat item array for key navigation
  type FlatItem =
    | { type: 'action'; item: CommandPaletteActionItem }
    | { type: 'tab'; item: CommandPaletteTabItem }
    | { type: 'student'; item: StudentSearchResult }
    | { type: 'staff'; item: StaffSearchResult }
    | { type: 'degree'; item: DegreeSearchResult }
    | { type: 'session'; item: SessionSearchResult };

  const flatItems: FlatItem[] = [
    ...visibleActions.map((a) => ({ type: 'action' as const, item: a })),
    ...visibleTabs.map((t) => ({ type: 'tab' as const, item: t })),
    ...visibleStudents.map((s) => ({ type: 'student' as const, item: s })),
    ...visibleStaff.map((st) => ({ type: 'staff' as const, item: st })),
    ...visibleDegrees.map((d) => ({ type: 'degree' as const, item: d })),
    ...visibleSessions.map((se) => ({ type: 'session' as const, item: se })),
  ];

  const totalItems = flatItems.length;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveCategory('all');
      setSelectedIndex(0);
      setStudentResults([]);
      setStaffResults([]);
      setDegreeResults([]);
      setSessionResults([]);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  const handleSelectItem = (flat: FlatItem) => {
    onClose();
    if (flat.type === 'action') {
      flat.item.onExecute();
    } else if (flat.type === 'tab') {
      onSelectTab(flat.item.id);
    } else if (flat.type === 'student' && onSelectStudent) {
      onSelectStudent(flat.item.id);
    } else if (flat.type === 'staff' && onSelectStaff) {
      onSelectStaff(flat.item.id);
    } else if (flat.type === 'degree' && onSelectDegree) {
      onSelectDegree(flat.item.id, flat.item.code);
    } else if (flat.type === 'session' && onSelectSession) {
      onSelectSession(flat.item.id, flat.item.session_number);
    }
  };

  // Keyboard navigation handler
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (totalItems > 0) {
        setSelectedIndex((prev) => (prev + 1) % totalItems);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (totalItems > 0) {
        setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (totalItems > 0 && selectedIndex < totalItems) {
        const selected = flatItems[selectedIndex];
        if (selected) {
          handleSelectItem(selected);
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-slate-950/65 backdrop-blur-md flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4 animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette Global Search"
    >
      <div
        className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150 max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Box */}
        <div className="relative flex items-center px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/80">
          {isLoading ? (
            <Loader2 className="h-5 w-5 text-blue-500 animate-spin shrink-0 mr-3" />
          ) : (
            <Search className="h-5 w-5 text-slate-400 dark:text-slate-500 shrink-0 mr-3" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students, degrees, sessions, tabs, actions... (Ctrl+K)"
            className="w-full h-14 bg-transparent text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none border-none"
            aria-label="Search command palette"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-2"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close Command Palette"
          >
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-slate-500 dark:text-slate-400">Esc</kbd>
          </button>
        </div>

        {/* Category Filter Chips Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-100/60 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800/80 overflow-x-auto custom-scrollbar">
          {[
            { id: 'all', label: 'All Results' },
            { id: 'sections', label: 'Sections', count: visibleTabs.length },
            { id: 'students', label: 'Students', count: studentResults.length },
            { id: 'staff', label: 'Staff', count: staffResults.length },
            { id: 'degrees', label: 'Degrees', count: degreeResults.length },
            { id: 'sessions', label: 'Sessions', count: sessionResults.length },
            { id: 'actions', label: 'Actions', count: visibleActions.length },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setActiveCategory(chip.id as CategoryFilter)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer ${activeCategory === chip.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/60'
                }`}
            >
              <span>{chip.label}</span>
              {chip.count !== undefined && chip.count > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${activeCategory === chip.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                >
                  {chip.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Results Body List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-4 max-h-[55vh]">
          {totalItems === 0 ? (
            <div className="p-10 text-center space-y-2">
              <div className="inline-flex p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                <Search className="h-6 w-6" />
              </div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No matching results found for &ldquo;{query}&rdquo;
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
                Try searching for a student or staff name, UPF number, registration number, degree code, session, or admin section.
              </div>
            </div>
          ) : (
            <>
              {/* Quick System Actions */}
              {visibleActions.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Zap className="h-3 w-3" />
                    Quick Actions
                  </div>
                  <div className="mt-1 space-y-1">
                    {visibleActions.map((act) => {
                      const itemIdx = flatItems.findIndex((f) => f.type === 'action' && f.item.id === act.id);
                      const isSelected = itemIdx === selectedIndex;
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => handleSelectItem({ type: 'action', item: act })}
                          onMouseEnter={() => setSelectedIndex(itemIdx)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={isSelected ? 'text-white' : 'text-amber-500'}>{act.icon}</span>
                            <div className="truncate">
                              <span className="font-bold">{act.label}</span>
                              {act.description && (
                                <span
                                  className={`ml-2 text-[11px] truncate hidden sm:inline ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                    }`}
                                >
                                  — {act.description}
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ml-2 ${isSelected
                                ? 'bg-blue-500 text-white'
                                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              }`}
                          >
                            Action
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navigation Sections */}
              {visibleTabs.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="h-3 w-3" />
                    Navigation & Views
                  </div>
                  <div className="mt-1 space-y-1">
                    {visibleTabs.map((tab) => {
                      const itemIdx = flatItems.findIndex((f) => f.type === 'tab' && f.item.id === tab.id);
                      const isSelected = itemIdx === selectedIndex;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => handleSelectItem({ type: 'tab', item: tab })}
                          onMouseEnter={() => setSelectedIndex(itemIdx)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={isSelected ? 'text-white' : 'text-blue-500 dark:text-blue-400'}>
                              {tab.icon}
                            </span>
                            <div className="truncate">
                              <span className="font-bold">{tab.label}</span>
                              {tab.description && (
                                <span
                                  className={`ml-2 text-[11px] truncate hidden sm:inline ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                    }`}
                                >
                                  — {tab.description}
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-md shrink-0 ml-2 ${isSelected
                                ? 'bg-blue-500 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              }`}
                          >
                            {tab.category}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Student Records */}
              {visibleStudents.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="h-3 w-3" />
                    Student Records ({visibleStudents.length})
                  </div>
                  <div className="mt-1 space-y-1">
                    {visibleStudents.map((st) => {
                      const itemIdx = flatItems.findIndex((f) => f.type === 'student' && f.item.id === st.id);
                      const isSelected = itemIdx === selectedIndex;
                      const statusColor =
                        st.verification_status === 'Approved'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : st.verification_status === 'Name Correction Requested'
                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';

                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleSelectItem({ type: 'student', item: st })}
                          onMouseEnter={() => setSelectedIndex(itemIdx)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors text-left cursor-pointer ${isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${isSelected ? 'bg-white/20 text-white' : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                                }`}
                            >
                              <User className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold truncate flex items-center gap-2">
                                <span>{st.name_with_initials}</span>
                                {st.degree_code && (
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${isSelected
                                        ? 'bg-white/20 text-white'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                      }`}
                                  >
                                    {st.degree_code}
                                  </span>
                                )}
                              </div>
                              <div
                                className={`text-[11px] truncate flex items-center gap-2 mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                  }`}
                              >
                                <span>Reg: {st.registration_no}</span>
                                {st.index_no && <span>| Index: {st.index_no}</span>}
                                {st.faculty && <span className="hidden sm:inline">| {st.faculty}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 ml-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${isSelected ? 'bg-white/20 text-white border-white/30' : statusColor
                                }`}
                            >
                              {st.verification_status || 'Pending'}
                            </span>
                            <ChevronRight className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Academic Staff Members */}
              {visibleStaff.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="h-3 w-3" />
                    Academic Staff ({visibleStaff.length})
                  </div>
                  <div className="mt-1 space-y-1">
                    {visibleStaff.map((st) => {
                      const itemIdx = flatItems.findIndex((f) => f.type === 'staff' && f.item.id === st.id);
                      const isSelected = itemIdx === selectedIndex;

                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleSelectItem({ type: 'staff', item: st })}
                          onMouseEnter={() => setSelectedIndex(itemIdx)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors text-left cursor-pointer ${isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${isSelected ? 'bg-white/20 text-white' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                                }`}
                            >
                              <Users className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold truncate flex items-center gap-2">
                                <span>{st.name}</span>
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${isSelected
                                      ? 'bg-white/20 text-white'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                  {st.upf_no}
                                </span>
                              </div>
                              <div
                                className={`text-[11px] truncate flex items-center gap-2 mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                  }`}
                              >
                                <span>{st.designation}</span>
                                {st.faculty && <span>| {st.faculty}</span>}
                                {st.seat_number && <span>| Seat #{st.seat_number}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 ml-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${isSelected
                                  ? 'bg-white/20 text-white border-white/30'
                                  : st.change_request_status === 'Pending'
                                    ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                                    : st.response_submitted
                                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                }`}
                            >
                              {st.change_request_status === 'Pending'
                                ? 'Pending Approval'
                                : st.response_submitted
                                  ? 'Submitted'
                                  : 'Registered'}
                            </span>
                            <ChevronRight className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Degrees & Courses */}
              {visibleDegrees.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="h-3 w-3" />
                    Degree Programs ({visibleDegrees.length})
                  </div>
                  <div className="mt-1 space-y-1">
                    {visibleDegrees.map((deg) => {
                      const itemIdx = flatItems.findIndex((f) => f.type === 'degree' && f.item.id === deg.id);
                      const isSelected = itemIdx === selectedIndex;
                      return (
                        <button
                          key={deg.id}
                          type="button"
                          onClick={() => handleSelectItem({ type: 'degree', item: deg })}
                          onMouseEnter={() => setSelectedIndex(itemIdx)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors text-left cursor-pointer ${isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${isSelected ? 'bg-white/20 text-white' : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                                }`}
                            >
                              <Award className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold truncate flex items-center gap-2">
                                <span className="font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-extrabold text-[11px]">
                                  {deg.code}
                                </span>
                                <span className="truncate">{deg.name_en}</span>
                              </div>
                              <div
                                className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                  }`}
                              >
                                Faculty: {deg.faculty} {deg.degree_no ? `| Deg No: #${deg.degree_no}` : ''}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className={`h-4 w-4 shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Convocation Sessions */}
              {visibleSessions.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" />
                    Convocation Sessions ({visibleSessions.length})
                  </div>
                  <div className="mt-1 space-y-1">
                    {visibleSessions.map((sess) => {
                      const itemIdx = flatItems.findIndex((f) => f.type === 'session' && f.item.id === sess.id);
                      const isSelected = itemIdx === selectedIndex;
                      return (
                        <button
                          key={sess.id}
                          type="button"
                          onClick={() => handleSelectItem({ type: 'session', item: sess })}
                          onMouseEnter={() => setSelectedIndex(itemIdx)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors text-left cursor-pointer ${isSelected
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${isSelected ? 'bg-white/20 text-white' : 'bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400'
                                }`}
                            >
                              #{sess.session_number}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold truncate">
                                {sess.session_name || `Session ${sess.session_number}`}
                              </div>
                              <div
                                className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                                  }`}
                              >
                                {sess.session_date ? `Date: ${sess.session_date} ` : ''}
                                {sess.faculty_1 ? `| ${sess.faculty_1}` : ''}
                                {sess.faculty_2 ? `, ${sess.faculty_2}` : ''}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className={`h-4 w-4 shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer info & shortcuts */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-mono text-[10px]">↑↓</kbd> Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-mono text-[10px]">↵</kbd> Select
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-mono text-[10px]">Esc</kbd> Close
            </span>
          </div>
          <span className="font-mono text-[10px] hidden sm:inline">Graduation Portal Search</span>
        </div>
      </div>
    </div>
  );
}
