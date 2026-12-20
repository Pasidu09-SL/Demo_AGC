'use client';

import { sitePath } from "@/sitePath";
import {demoFetch as fetch, readDemo, academicProfile, demoSessions} from "@/demo";
import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { ThemeToggle } from '@/components/ThemeToggle';
import { DeveloperCredits } from '@/components/DeveloperCredits';
import {
  GraduationCap, Loader2, User, Mail, ShieldAlert, CheckCircle2,
  AlertTriangle, Upload, FileText, Calendar, Building2, Check, RefreshCw, Lock, X, LogOut, Info, Clock, AlertCircle, ChevronDown, ChevronUp, Trash2
} from 'lucide-react';
import { DesignationSelect } from '@/components/ui/DesignationSelect';
import { formatDateDDMMYYYY } from '@/lib/utils';

function StaffPortalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [upfInput, setUpfInput] = useState('');
  const [derivedEmail, setDerivedEmail] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [isTokenExpired, setIsTokenExpired] = useState(false);

  // Toast notifications state
  const [toastInfo, setToastInfo] = useState<string | null>(null);
  const [toastError, setToastError] = useState<string | null>(null);
  const [toastSuccess, setToastSuccess] = useState<string | null>(null);

  // Profile data & form states
  const [profile, setProfile] = useState<any>(null);
  const [availableSessions, setAvailableSessions] = useState<any[]>([]);
  const [expandedSessions, setExpandedSessions] = useState<number[]>([]);

  const [attending, setAttending] = useState<boolean | null>(null);
  const [selectedSessions, setSelectedSessions] = useState<number[]>([]);
  const [eligibleCloak, setEligibleCloak] = useState<string>('');

  // Change request state
  const [requestChange, setRequestChange] = useState(false);
  const [requestedDesignation, setRequestedDesignation] = useState('');
  const [requestedAppointmentDate, setRequestedAppointmentDate] = useState('');
  const [masterDesignationOptions, setMasterDesignationOptions] = useState<string[]>([]);
  const [proofFilePath, setProofFilePath] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/academic-staff/designations')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setMasterDesignationOptions(json.data);
        }
      })
      .catch(() => {});
  }, []);
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [isDraggingProof, setIsDraggingProof] = useState(false);

  // Draft Auto-Save state & ref
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const isInitialLoad = useRef(true);

  // Lock & Submit states
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showLogoutConfirmModal, setShowLogoutConfirmModal] = useState(false);

  // Auto-dismiss toast timers
  useEffect(() => {
    if (toastError) {
      const timer = setTimeout(() => setToastError(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [toastError]);

  useEffect(() => {
    if (toastSuccess) {
      const timer = setTimeout(() => setToastSuccess(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [toastSuccess]);

  useEffect(() => {
    if (toastInfo) {
      const timer = setTimeout(() => setToastInfo(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [toastInfo]);

  // Check URL query parameters for info messages
  useEffect(() => {
    const infoParam = searchParams.get('info');
    if (infoParam === 'logged_out') {
      setToastInfo('You have logged out successfully.');
    }
  }, [searchParams]);

  // Restore local data before painting a portal switch.
  React.useLayoutEffect(() => {
    if (token) {
      // Whenever a token parameter is present in URL (clicking magic link), force UPF login screen
      setIsVerified(false);
      fetch(`/api/academic-staff/verify-token?token=${encodeURIComponent(token)}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.email) {
            setDerivedEmail(json.email);
            setIsTokenExpired(false);
          } else if (json.code === 'EXPIRED_OR_SUPERSEDED' || !json.valid) {
            setIsTokenExpired(true);
            const msg = json.error || 'This magic link has expired or a newer link has been generated. Please check your email inbox for the latest link.';
            setToastError(msg);
            setVerifyError(msg);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      fetchProfile();
    }
  }, [token]);

  const fetchProfile = () => {
    try {
      const db = readDemo();
      const staff = academicProfile(db);
      if (staff) {
        setProfile(staff);
        setIsVerified(true);
        const isChancellor = staff.procession === 'chancellor';
        const availSess = demoSessions(db);
        setAvailableSessions(availSess);

        setAttending(staff.attending_convocation ?? null);

        if (isChancellor) {
          const allSessionNums = availSess.map((s: any) => Number(s.session_number));
          if (Array.isArray(staff.preferred_sessions) && staff.preferred_sessions.length > 0) {
            setSelectedSessions(staff.preferred_sessions.map((x: any) => Number(x)));
          } else {
            setSelectedSessions(allSessionNums);
          }
          setEligibleCloak('Ceremonial');
        } else {
          setSelectedSessions((staff.preferred_sessions || []).map((x: any) => Number(x)));
          const loadedCloak = staff.eligible_cloak || '';
          setEligibleCloak(staff.attending_convocation === false ? 'None' : loadedCloak);
        }

        if (staff.change_request_status === 'Pending' || staff.requested_designation || staff.requested_appointment_date) {
          setRequestChange(true);
          setRequestedDesignation(staff.requested_designation || '');
          setRequestedAppointmentDate(staff.requested_appointment_date || '');
          setProofFilePath(staff.proof_document_path || null);
        }
      } else {
        setIsVerified(false);
      }
    } catch (err: any) {
      setIsVerified(false);
    } finally {
      setLoading(false);
    }
  };

  // Debounced Real-time Draft Auto-Save
  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }
    if (!isVerified || !profile || profile.response_submitted || profile.is_locked) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/academic-staff/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attending_convocation: attending,
            preferred_sessions: selectedSessions,
            eligible_cloak: eligibleCloak,
            request_change: requestChange,
            requested_designation: requestedDesignation,
            requested_appointment_date: requestedAppointmentDate,
            proof_document_path: proofFilePath,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setToastSuccess('Draft responses saved automatically.');
        }
      } catch {
        // ignore error silently
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [attending, selectedSessions, eligibleCloak, requestChange, requestedDesignation, requestedAppointmentDate, proofFilePath]);

  // Handle UPF Verification
  const handleVerifyUPF = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      const err = 'Secure Link Required: Access to the staff portal requires clicking your official email magic link.';
      setToastError(err);
      setVerifyError(err);
      return;
    }
    if (isTokenExpired) {
      const err = 'Link Expired: This magic link is no longer active. Please check your email inbox for the latest link.';
      setToastError(err);
      setVerifyError(err);
      return;
    }
    if (!upfInput.trim()) {
      const err = 'Please enter your UPF Number.';
      setToastError(err);
      setVerifyError(err);
      return;
    }
    setVerifying(true);
    setVerifyError(null);
    setToastError(null);

    try {
      const res = await fetch('/api/academic-staff/verify-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, upfNo: upfInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.code === 'EXPIRED_OR_SUPERSEDED') {
          setIsTokenExpired(true);
          const err = 'This magic link has expired or a new registration link has been generated. Please check your email inbox for the latest link.';
          setToastError(err);
          throw new Error(err);
        } else if (json.code === 'UPF_MISMATCH') {
          const err = 'UPF Number mismatch. The entered UPF Number does not match the registered recipient for this magic link.';
          setToastError(err);
          throw new Error(err);
        }
        const err = json.error || 'Verification failed. Please check your UPF Number.';
        setToastError(err);
        throw new Error(err);
      }
      setProfile(json.data);
      setIsVerified(true);
      setToastSuccess('UPF identity verified successfully!');
      fetchProfile();
    } catch (err: any) {
      setVerifyError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  // Helper for client-side image compression
  const compressImageFile = async (file: File, maxSizeBytes: number = 2 * 1024 * 1024): Promise<File> => {
    if (file.size <= maxSizeBytes || !file.type.startsWith('image/')) {
      return file;
    }
    return new Promise((resolve) => {
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_DIM = 2048;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.85;
        const compressStep = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) return resolve(file);
              if (blob.size <= maxSizeBytes || quality <= 0.25) {
                const newFileName = file.name.replace(/\.[^/.]+$/, '.jpg');
                const compressedFile = new File([blob], newFileName, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                quality -= 0.15;
                compressStep();
              }
            },
            'image/jpeg',
            quality
          );
        };
        compressStep();
      };
      img.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  // Proof upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file = e.target.files?.[0];
    if (!file) return;

    setUploadingProof(true);
    setSaveError(null);

    try {
      const wasOver5MB = file.size > 5 * 1024 * 1024;
      if (wasOver5MB && file.type.startsWith('image/')) {
        file = await compressImageFile(file);
      }

      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/academic-staff/upload-proof', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to upload proof document.');
      }

      setProofFilePath(json.filePath);
      setProofFileName(json.filename || file.name);
      setToastSuccess(
        json.compressed || (wasOver5MB && file.size <= 5 * 1024 * 1024)
          ? 'Proof document uploaded & compressed to under 5MB!'
          : 'Proof document uploaded successfully!'
      );
    } catch (err: any) {
      setSaveError(err.message);
      setToastError(err.message);
    } finally {
      setUploadingProof(false);
    }
  };

  const handleProofDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingProof(true);
  };

  const handleProofDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingProof(false);
  };

  const handleProofDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingProof(false);

    let file = e.dataTransfer.files?.[0];
    if (!file) return;

    setUploadingProof(true);
    setSaveError(null);

    try {
      const wasOver5MB = file.size > 5 * 1024 * 1024;
      if (wasOver5MB && file.type.startsWith('image/')) {
        file = await compressImageFile(file);
      }

      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/academic-staff/upload-proof', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to upload proof document.');
      }

      setProofFilePath(json.filePath);
      setProofFileName(json.filename || file.name);
      setToastSuccess(
        json.compressed || (wasOver5MB && file.size <= 5 * 1024 * 1024)
          ? 'Proof document uploaded & compressed to under 5MB!'
          : 'Proof document uploaded successfully!'
      );
    } catch (err: any) {
      setSaveError(err.message);
      setToastError(err.message);
    } finally {
      setUploadingProof(false);
    }
  };

  // Toggle session selection
  const toggleSession = (sessNum: number) => {
    if (profile?.response_submitted || profile?.is_locked) return;
    if (selectedSessions.includes(sessNum)) {
      setSelectedSessions(selectedSessions.filter((s) => s !== sessNum));
    } else {
      setSelectedSessions([...selectedSessions, sessNum]);
    }
  };

  // Submit response
  const handleConfirmSubmit = async () => {
    setShowConfirmModal(false);
    setSaving(true);
    setSaveSuccess(null);
    setSaveError(null);

    try {
      if (requestChange) {
        if (!requestedDesignation.trim() && !requestedAppointmentDate.trim()) {
          throw new Error('Please specify your requested Designation or requested Appointment Date / Last Promotion Date.');
        }
        if (!proofFilePath) {
          throw new Error('Proof document upload is mandatory when requesting changes to designation or appointment date / last promotion date.');
        }
      }

      const payload = {
        attending_convocation: attending,
        preferred_sessions: selectedSessions,
        eligible_cloak: attending ? eligibleCloak : 'None',
        request_change: requestChange,
        requested_designation: requestedDesignation.trim(),
        requested_appointment_date: requestedAppointmentDate.trim(),
        proof_document_path: proofFilePath,
      };

      const res = await fetch('/api/academic-staff/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to submit response.');
      }

      setSaveSuccess('Your convocation response has been submitted and locked successfully!');
      setToastSuccess('Your convocation response has been submitted and locked successfully!');
      fetchProfile();
    } catch (err: any) {
      setSaveError(err.message);
      setToastError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/academic-staff/logout', { method: 'POST' });
    } catch (e) {
      // ignore
    }
    setIsVerified(false);
    setProfile(null);
    setUpfInput('');
    setToastInfo('You have logged out successfully.');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Loading Academic Staff Portal...</p>
        </div>
      </div>
    );
  }

  // 1. Identity Verification Step (Require Magic Link + UPF Number) - Matching Student Authenticator layout
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col justify-between relative transition-colors duration-200 font-sans">
        {/* Floating Toast Container */}
        <div className="fixed top-3 sm:top-6 left-3 right-3 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm z-[100] flex flex-col gap-3 pointer-events-none">
          {toastInfo && (
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-blue-500/30 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
              <div className="p-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-500/20 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-0.5 min-w-0">
                <h4 className="text-xs font-black tracking-wide text-slate-900 dark:text-white uppercase">Info</h4>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug break-words">{toastInfo}</p>
              </div>
              <button type="button" onClick={() => setToastInfo(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md shrink-0">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {toastSuccess && (
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-emerald-500/30 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
              <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-0.5 min-w-0">
                <h4 className="text-xs font-black tracking-wide text-slate-900 dark:text-white uppercase">Success</h4>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug break-words">{toastSuccess}</p>
              </div>
              <button type="button" onClick={() => setToastSuccess(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md shrink-0">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {toastError && (
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-red-500/30 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
              <div className="p-1.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg border border-red-500/20 shrink-0">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-0.5 min-w-0">
                <h4 className="text-xs font-black tracking-wide text-slate-900 dark:text-white uppercase">Error</h4>
                <p className="text-xs font-semibold text-red-600 dark:text-red-400 leading-snug whitespace-pre-wrap break-words">{toastError}</p>
              </div>
              <button type="button" onClick={() => setToastError(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md shrink-0">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Background Gradient Glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-blue-600/5 dark:bg-blue-600/10 blur-[100px] sm:blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-[100px] sm:blur-[120px]" />
        </div>

        {/* Top Navbar */}
        <header className="border-b border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 md:bg-white/70 md:dark:bg-slate-950/70 md:backdrop-blur-md sticky top-0 z-50 px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 mr-2 sm:mr-4">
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
          <div className="hidden sm:flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />
          </div>
        </header>

        {/* Main Grid View */}
        <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-5 sm:gap-6 lg:gap-10 max-w-7xl mx-auto w-full px-3.5 sm:px-6 py-4 sm:py-6 lg:py-6">
          {/* Left Column: Info & Branding Section */}
          <div className="flex-1 space-y-3 sm:space-y-4 lg:space-y-6 lg:max-w-md w-full text-center lg:text-left">
            {/* University Crest Logo */}
            <div className="flex items-center justify-center lg:justify-start">
              <img src={sitePath("/templates/RUSL.png")} alt="Rajarata University of Sri Lanka Logo" className="w-24 h-16 sm:w-32 sm:h-24 object-contain" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold border border-blue-500/20 dark:border-blue-500/25">
                Staff Registration Console
              </div>
            </div>

            <div className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto lg:mx-0 space-y-2.5 sm:space-y-4 text-center lg:text-left">
              <p>
                Welcome to the Staff Registration Console of the Graduation Portal of the Rajarata University of Sri Lanka. This self-service portal enables academic staff members to confirm procession attendance, select preferred convocation sessions, specify ceremonial cloaks, and verify appointment details for the upcoming convocation ceremony.
              </p>
              <p>
                To enter your portal, please verify your University Personnel File (UPF) Number. Your registered email address has been automatically pre-filled from your invitation magic link.
              </p>
            </div>
          </div>

          {/* Right Column: Authenticator Card */}
          <div className="w-full max-w-md">
            <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl sm:rounded-3xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-blue-500 via-sky-500 to-blue-600" />
              <CardHeader className="space-y-1 pb-3 sm:pb-5 px-4 sm:px-6 pt-4 sm:pt-6">
                <CardTitle className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  Staff Authenticator
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Enter your UPF number to verify identity and access your convocation portal.
                </CardDescription>
              </CardHeader>

              <CardContent className="px-4 sm:px-6 pb-5 sm:pb-6">
                <form onSubmit={handleVerifyUPF} className="space-y-3.5 sm:space-y-4">

                  {/* Email Address Field - Derived Automatically */}
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        placeholder={derivedEmail || profile?.email || "Access via magic link to pre-fill"}
                        value={derivedEmail || profile?.email || ''}
                        readOnly
                        className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed rounded-xl pl-10 text-base sm:text-sm h-11"
                      />
                      <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 dark:text-slate-600" />
                    </div>
                  </div>

                  {/* UPF Number Field */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="upf" className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                        UPF NUMBER / STAFF ID
                      </Label>
                    </div>

                    <div className="relative">
                      <Input
                        id="upf"
                        type="text"
                        placeholder="UPF Number (XH000000)"
                        value={upfInput}
                        onChange={(e) => setUpfInput(e.target.value)}
                        disabled={isTokenExpired || !token}
                        required
                        className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl pl-10 text-base sm:text-sm h-11 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 uppercase"
                      />
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 dark:text-slate-600" />
                    </div>
                  </div>

                  {/* Submit Action Button */}
                  <Button
                    type="submit"
                    disabled={verifying || isTokenExpired || !token}
                    className="w-full h-11 sm:h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md text-sm sm:text-base mt-2 disabled:opacity-50 min-h-[44px]"
                  >
                    {verifying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Verifying...
                      </>
                    ) : (
                      'Verify & Enter'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-900 transition-colors duration-200">
          <DeveloperCredits />
        </footer>

        {/* Floating Theme Toggle for Mobile Screens */}
        <div className="fixed bottom-5 right-5 z-50 sm:hidden">
          <ThemeToggle mode="single" />
        </div>
      </div>
    );
  }

  const renderProcessionBadge = (procKey: string) => {
    const PROCESSIONS: Record<string, { label: string; className: string }> = {
      chancellor: { label: "Chancellor's Procession", className: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/50" },
      senate: { label: "Senate Procession", className: "bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-700/50" },
      executive_members: { label: "Executive Members Procession", className: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/50" },
      academic_staff: { label: "Academic Staff Procession", className: "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700/50" },
      academic_support_staff: { label: "Academic Support Staff Procession", className: "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-700/50" },
      other_staff: { label: "Other Staff Procession", className: "bg-slate-500/15 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700/50" },
    };
    const procInfo = PROCESSIONS[procKey] || { label: procKey || 'Academic Staff Procession', className: "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700/50" };
    return (
      <Badge className={`${procInfo.className} font-bold text-xs border px-2.5 py-0.5`}>
        {procInfo.label}
      </Badge>
    );
  };

  const isLockedOut = profile?.response_submitted || profile?.is_locked;

  // Step completion flags for Progress Stepper (Real-time updates)
  const isSessionsDone = selectedSessions.length > 0 || attending === false;
  const isCloakDone = (eligibleCloak !== '' && eligibleCloak !== 'None') || attending === false;
  const isAttendanceDone = attending !== null;
  const isDesignationDone = !requestChange || ((requestedDesignation.trim() !== '' || requestedAppointmentDate.trim() !== '') && proofFilePath !== null);
  const isAllDone = isAttendanceDone && isDesignationDone && isSessionsDone && isCloakDone;

  // 2. Verified Main Portal View
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col justify-between relative transition-colors duration-200 font-sans">
      {/* Background Gradient Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-blue-600/5 dark:bg-blue-600/10 blur-[100px] sm:blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-[100px] sm:blur-[120px]" />
      </div>

      {/* Floating Toast Container */}
      <div className="fixed top-3 sm:top-6 left-3 right-3 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm z-[100] flex flex-col gap-3 pointer-events-none">
        {toastInfo && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-blue-500/30 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-500/20 shrink-0">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5 min-w-0">
              <h4 className="text-xs font-black tracking-wide text-slate-900 dark:text-white uppercase">Info</h4>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug break-words">{toastInfo}</p>
            </div>
            <button type="button" onClick={() => setToastInfo(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {toastSuccess && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-emerald-500/30 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20 shrink-0">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5 min-w-0">
              <h4 className="text-xs font-black tracking-wide text-slate-900 dark:text-white uppercase">Success</h4>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug break-words">{toastSuccess}</p>
            </div>
            <button type="button" onClick={() => setToastSuccess(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {toastError && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-red-500/30 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg border border-red-500/20 shrink-0">
              <AlertCircle className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5 min-w-0">
              <h4 className="text-xs font-black tracking-wide text-slate-900 dark:text-white uppercase">Error</h4>
              <p className="text-xs font-semibold text-red-600 dark:text-red-400 leading-snug whitespace-pre-wrap break-words">{toastError}</p>
            </div>
            <button type="button" onClick={() => setToastError(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Top Navbar */}
      <header className="border-b border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 md:bg-white/70 md:dark:bg-slate-950/70 md:backdrop-blur-md sticky top-0 z-50 px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 mr-2 sm:mr-4">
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
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLogoutConfirmModal(true)}
            className="text-xs font-semibold h-9 px-3 gap-1.5 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 dark:hover:bg-red-950/30 dark:hover:text-red-400 dark:hover:border-red-900 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      {/* Floating Centered Stepper Pill (Text + Circle Grid 100% Synced) */}
      <div className="sticky top-[65px] sm:top-[73px] z-40 flex justify-center px-2 sm:px-4 py-1.5 pointer-events-none drop-shadow-xl">
        <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-xl shadow-slate-900/20 dark:shadow-black/90 rounded-2xl sm:rounded-full px-3 sm:px-7 py-1.5 sm:py-3 flex flex-col sm:flex-row items-center justify-between sm:justify-center gap-1 sm:gap-5 overflow-visible max-w-[92vw] sm:max-w-full w-full sm:w-auto ring-1 ring-slate-900/10 dark:ring-slate-700/60">
          
          {/* Mobile Layout (Unified Equal 4-Column Grid: Attendance -> Sessions -> Cloak -> Submit) */}
          <div className="sm:hidden grid grid-cols-4 w-full relative">
            {/* Connecting Lines Behind Circles */}
            <div className="absolute bottom-[8px] left-[12.5%] right-[12.5%] flex items-center z-0">
              <div className={`h-[2px] flex-1 transition-colors ${isAttendanceDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
              <div className={`h-[2px] flex-1 transition-colors ${isSessionsDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
              <div className={`h-[2px] flex-1 transition-colors ${isCloakDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
            </div>

            {/* Stage 1: Attendance */}
            <div
              onClick={() => document.getElementById('attendance-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex flex-col items-center justify-center cursor-pointer group z-10"
            >
              <span className={`text-[8.5px] font-extrabold uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isAttendanceDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                Attendance
              </span>
              <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isAttendanceDone ? 'bg-emerald-500 text-white shadow-xs' : 'bg-blue-600 text-white shadow-xs'}`}>
                {isAttendanceDone ? <Check className="h-2.5 w-2.5" /> : '1'}
              </div>
            </div>

            {/* Stage 2: Sessions */}
            <div
              onClick={() => document.getElementById('sessions-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex flex-col items-center justify-center cursor-pointer group z-10"
            >
              <span className={`text-[8.5px] font-extrabold uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isSessionsDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                Sessions
              </span>
              <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isSessionsDone ? 'bg-emerald-500 text-white shadow-xs' : isAttendanceDone ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isSessionsDone ? <Check className="h-2.5 w-2.5" /> : '2'}
              </div>
            </div>

            {/* Stage 3: Cloak */}
            <div
              onClick={() => document.getElementById('cloak-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex flex-col items-center justify-center cursor-pointer group z-10"
            >
              <span className={`text-[8.5px] font-extrabold uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isCloakDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                Cloak
              </span>
              <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isCloakDone ? 'bg-emerald-500 text-white shadow-xs' : isSessionsDone ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isCloakDone ? <Check className="h-2.5 w-2.5" /> : '3'}
              </div>
            </div>

            {/* Stage 4: Submit */}
            <div
              onClick={() => document.getElementById('submit-section')?.scrollIntoView({ behavior: 'smooth' })}
              className={`flex flex-col items-center justify-center cursor-pointer group z-10 relative overflow-visible ${isAllDone && !isLockedOut ? 'animate-pulse' : ''}`}
            >
              <span className={`text-[8.5px] font-black uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isLockedOut ? 'text-emerald-600 dark:text-emerald-400' : isAllDone ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-400 dark:text-slate-500'}`}>
                {isLockedOut ? 'Submitted' : 'Submit'}
              </span>
              <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isLockedOut ? 'bg-emerald-500 text-white shadow-xs' : isAllDone ? 'bg-blue-600 text-white ring-2 ring-blue-500/50 shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isLockedOut ? <Check className="h-2.5 w-2.5" /> : '4'}
              </div>
            </div>
          </div>

          {/* Desktop Layout (Inline Stepper Row: Attendance -> Sessions -> Cloak -> Submit) */}
          <div className="hidden sm:flex items-center justify-center gap-5">
            {/* Stage 1: Attendance */}
            <div
              onClick={() => document.getElementById('attendance-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-1.5 cursor-pointer group shrink-0"
            >
              <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isAttendanceDone ? 'bg-emerald-500 text-white shadow-sm' : 'bg-blue-600 text-white shadow-md'}`}>
                {isAttendanceDone ? <Check className="h-3.5 w-3.5" /> : '1'}
              </div>
              <span className={`text-xs font-bold transition ${isAttendanceDone ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>
                Attendance
              </span>
            </div>

            <div className={`h-[2px] w-6 transition-colors ${isAttendanceDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />

            {/* Stage 2: Sessions */}
            <div
              onClick={() => document.getElementById('sessions-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-1.5 cursor-pointer group shrink-0"
            >
              <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isSessionsDone ? 'bg-emerald-500 text-white shadow-sm' : isAttendanceDone ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isSessionsDone ? <Check className="h-3.5 w-3.5" /> : '2'}
              </div>
              <span className={`text-xs font-bold transition ${isSessionsDone ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                Sessions
              </span>
            </div>

            <div className={`h-[2px] w-6 transition-colors ${isSessionsDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />

            {/* Stage 3: Cloak */}
            <div
              onClick={() => document.getElementById('cloak-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-1.5 cursor-pointer group shrink-0"
            >
              <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isCloakDone ? 'bg-emerald-500 text-white shadow-sm' : isSessionsDone ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isCloakDone ? <Check className="h-3.5 w-3.5" /> : '3'}
              </div>
              <span className={`text-xs font-bold transition ${isCloakDone ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                Cloak
              </span>
            </div>

            <div className={`h-[2px] w-6 transition-colors ${isCloakDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />

            {/* Stage 4: Submit */}
            <div
              onClick={() => document.getElementById('submit-section')?.scrollIntoView({ behavior: 'smooth' })}
              className={`flex items-center gap-1.5 cursor-pointer group shrink-0 ${isAllDone && !isLockedOut ? 'animate-pulse' : ''}`}
            >
              <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isLockedOut ? 'bg-emerald-500 text-white shadow-sm' : isAllDone ? 'bg-blue-600 text-white ring-4 ring-blue-500/50 shadow-md scale-105' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isLockedOut ? <Check className="h-3.5 w-3.5" /> : '4'}
              </div>
              <span className={`text-xs font-bold transition ${isLockedOut ? 'text-slate-700 dark:text-slate-300' : isAllDone ? 'text-blue-600 dark:text-blue-400 font-extrabold uppercase' : 'text-slate-500 dark:text-slate-400'}`}>
                {isLockedOut ? 'Submitted' : 'Submit'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl sm:rounded-3xl">
            <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-950/60 text-amber-600 rounded-2xl flex items-center justify-center mb-2">
                <Lock className="w-5 h-5" />
              </div>
              <CardTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Submit & Lock Convocation Response?
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Once submitted, your procession session preferences and cloak choices will be permanently locked out and cannot be edited.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 dark:text-slate-300 space-y-2 py-2 px-4 sm:px-6">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div><span className="font-semibold text-slate-900 dark:text-slate-100">Attendance:</span> {attending ? 'Attending Procession' : 'Not Attending'}</div>
                <div><span className="font-semibold text-slate-900 dark:text-slate-100">Selected Sessions:</span> {selectedSessions.length > 0 ? selectedSessions.sort((a,b)=>a-b).join(', ') : 'None'}</div>
                <div><span className="font-semibold text-slate-900 dark:text-slate-100">Cloak Type:</span> {attending ? eligibleCloak : 'None'}</div>
                {requestChange && <div><span className="font-semibold text-slate-900 dark:text-slate-100">Change Request:</span> {requestedDesignation || requestedAppointmentDate}</div>}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 pb-4 px-4 sm:px-6 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowConfirmModal(false)}
                className="w-full sm:w-auto h-10 sm:h-9 text-xs font-semibold rounded-xl"
              >
                Back to Edit
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmSubmit}
                disabled={saving}
                className="w-full sm:w-auto h-10 sm:h-9 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Lock className="w-3.5 h-3.5 mr-1.5" />}
                Yes, Submit & Lock
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl sm:rounded-3xl">
            <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-950/60 text-red-600 rounded-2xl flex items-center justify-center mb-2">
                <LogOut className="w-5 h-5" />
              </div>
              <CardTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Confirm Staff Portal Logout
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to log out of the Academic Staff Portal?
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 dark:text-slate-300 space-y-2 py-2 px-4 sm:px-6">
              <p>Any unsaved changes or unsubmitted form responses will be preserved as draft, but you will need to re-verify your link to sign back in.</p>
            </CardContent>
            <CardFooter className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 pb-4 px-4 sm:px-6 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowLogoutConfirmModal(false)}
                className="w-full sm:w-auto h-10 sm:h-9 text-xs font-semibold rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setShowLogoutConfirmModal(false);
                  handleLogout();
                }}
                className="w-full sm:w-auto h-10 sm:h-9 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                Yes, Logout
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      <main className="flex-1 max-w-4xl mx-auto w-full space-y-4 sm:space-y-6 px-3.5 sm:px-6 py-4 sm:py-6 pb-8">
        {/* Status Alerts Banners */}
        {isLockedOut && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl flex items-start gap-3.5 shadow-xs">
            <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-500/25">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">Convocation Response Submitted & Locked</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Your convocation procession preferences have been submitted and locked in. Your details have been submitted to the Exam Division for final review.
              </p>
            </div>
          </div>
        )}

        {/* Staff Profile Card */}
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-3.5 sm:pb-4 px-4 sm:px-6 pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <User className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>{profile?.name}</span>
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  UPF No: <span className="font-bold text-slate-800 dark:text-slate-200">{profile?.upf_no}</span> | Faculty: <span className="font-bold text-slate-800 dark:text-slate-200">{profile?.faculty}</span>
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 sm:mt-0">
                {profile?.change_request_status && profile.change_request_status !== 'None' && (
                  <Badge
                    variant="outline"
                    className={
                      profile.change_request_status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-semibold'
                        : profile.change_request_status === 'Pending'
                        ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300 text-xs font-semibold'
                        : 'bg-red-50 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-300 text-xs font-semibold'
                    }
                  >
                    Audit Status: {profile.change_request_status === 'Pending' ? 'Pending Admin Review' : profile.change_request_status}
                  </Badge>
                )}
                {isLockedOut ? (
                  <Badge className="bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Response Submitted
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Response Pending
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-3.5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800/80 min-w-0 flex flex-col justify-center">
              <span className="text-slate-500 block mb-1 text-[11px] font-semibold uppercase tracking-wider">Procession Group</span>
              <div>{renderProcessionBadge(profile?.procession || 'academic_staff')}</div>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800/80 min-w-0 flex flex-col justify-center">
              <span className="text-slate-500 block mb-1 text-[11px] font-semibold uppercase tracking-wider">Current Designation</span>
              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-snug block break-words">{profile?.designation || 'N/A'}</span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800/80 min-w-0 flex flex-col justify-center">
              <span className="text-slate-500 block mb-1 text-[11px] font-semibold uppercase tracking-wider">Appointment Date / Last Promotion Date</span>
              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-snug block break-words">
                {profile?.appointment_date ? formatDateDDMMYYYY(profile.appointment_date) : 'N/A'}
              </span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800/80 min-w-0 flex flex-col justify-center">
              <span className="text-slate-500 block mb-1 text-[11px] font-semibold uppercase tracking-wider">Email Address</span>
              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-snug block break-words">{profile?.email || 'N/A'}</span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800/80 min-w-0 flex flex-col justify-center">
              <span className="text-slate-500 block mb-1 text-[11px] font-semibold uppercase tracking-wider">Contact Number</span>
              <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-snug block break-words">{profile?.contact_no || 'N/A'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Procession Attendance Card */}
        <Card
          id="attendance-card"
          className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl transition-all duration-200"
        >
          <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Procession Attendance Preference</span>
                </CardTitle>
                <CardDescription className="text-xs leading-relaxed mt-0.5">
                  Please select your preference for attending the convocation academic procession. If you select &quot;Not Attending&quot;, remaining sections will be skipped.
                </CardDescription>
              </div>
              {isAttendanceDone && (
                <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                disabled={isLockedOut}
                onClick={() => {
                  setAttending(true);
                }}
                className={`p-4 rounded-xl border text-left transition flex items-start gap-3 min-h-[64px] ${
                  attending === true
                    ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 ring-2 ring-blue-500/30 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                } ${isLockedOut ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'}`}
              >
                <div className={`p-2 rounded-lg shrink-0 ${attending === true ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Attending Procession</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                    I will attend the academic procession for convocation session(s).
                  </span>
                </div>
              </button>

              <button
                type="button"
                disabled={isLockedOut}
                onClick={() => {
                  setAttending(false);
                  setEligibleCloak('None');
                }}
                className={`p-4 rounded-xl border text-left transition flex items-start gap-3 min-h-[64px] ${
                  attending === false
                    ? 'border-red-500 bg-red-50/80 dark:bg-red-950/40 text-red-900 dark:text-red-200 ring-2 ring-red-500/30 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                } ${isLockedOut ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'}`}
              >
                <div className={`p-2 rounded-lg shrink-0 ${attending === false ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  <X className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Not Attending</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                    I will NOT be able to attend the convocation procession.
                  </span>
                </div>
              </button>
            </div>

            {attending === false && !isLockedOut && (
              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  You have marked <strong>Not Attending</strong>. Session and Cloak selections are skipped. Scroll down to click <strong>Submit Convocation Response</strong> to complete your response.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Designation & Appointment Date / Last Promotion Date Verification Card */}
        {!isLockedOut && (
          <Card
            id="designation-card"
            className={`border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl transition-all duration-200 ${
              attending === false ? 'opacity-50 pointer-events-none filter grayscale-[30%] select-none' : ''
            }`}
          >
            <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
              <div className="flex flex-row justify-between items-center gap-3">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Designation & Appointment Date / Last Promotion Date Verification</span>
                </CardTitle>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1.5 rounded-lg border border-blue-500/20 shadow-2xs">
                  <input
                    type="checkbox"
                    checked={requestChange}
                    disabled={attending === false}
                    onChange={(e) => setRequestChange(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 disabled:opacity-50 cursor-pointer"
                  />
                  <span>Request Changes</span>
                </label>
              </div>
              <CardDescription className="text-xs leading-relaxed mt-1">
                If your designation or appointment date / last promotion date is inaccurate, check &quot;Request Changes&quot; to submit proposed edits with mandatory proof documentation.
              </CardDescription>
            </CardHeader>

            {requestChange && attending !== false && (
              <CardContent className="space-y-4 pt-3 px-4 sm:px-6 pb-5 sm:pb-6 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Requested Designation</Label>
                    <DesignationSelect
                      value={requestedDesignation}
                      onChange={(val) => setRequestedDesignation(val)}
                      designations={masterDesignationOptions}
                      placeholder="Select requested designation..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Requested Appointment Date / Last Promotion Date</Label>
                    <Input
                      type="date"
                      value={requestedAppointmentDate}
                      onChange={(e) => setRequestedAppointmentDate(e.target.value)}
                      className="h-10 sm:h-9 text-base sm:text-xs"
                    />
                  </div>
                </div>

                {/* Mandatory Proof Upload Dropzone */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    Upload Proof Document <span className="text-red-500 font-bold">* (Mandatory)</span>
                  </Label>
                  <div
                    onDragOver={handleProofDragOver}
                    onDragEnter={handleProofDragOver}
                    onDragLeave={handleProofDragLeave}
                    onDrop={handleProofDrop}
                    className={`border-2 border-dashed rounded-xl p-4 sm:p-6 text-center transition-all duration-200 ${
                      isDraggingProof
                        ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 shadow-xl scale-[1.01] ring-4 ring-blue-500/20'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/50'
                    }`}
                  >
                    {uploadingProof ? (
                      <div className="flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-400 py-2">
                        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                        Uploading document...
                      </div>
                    ) : isDraggingProof ? (
                      <div className="space-y-2 pointer-events-none py-2">
                        <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 dark:text-blue-400 mx-auto animate-bounce" />
                        <p className="text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-300">
                          Drop proof document here to upload
                        </p>
                        <p className="text-[11px] text-blue-600/80 dark:text-blue-400/80">
                          PDF, PNG, JPG, WEBP (Max 5MB - auto-compressed if larger)
                        </p>
                      </div>
                    ) : proofFilePath ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs gap-2">
                        <div className="flex items-center gap-2 overflow-hidden w-full sm:w-auto">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                            {proofFileName || 'Proof Document Uploaded'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-slate-700">
                          <a
                            href={proofFilePath}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                          >
                            View File
                          </a>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setProofFilePath(null);
                              setProofFileName(null);
                              setToastInfo('Uploaded proof document cleared.');
                            }}
                            className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 h-7 px-2 text-xs font-semibold flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Clear
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mb-1 leading-relaxed">
                          Drag & drop or click to upload official appointment/promotion letter or gazette
                        </p>
                        <p className="text-[11px] text-slate-400">PDF, PNG, JPG, WEBP (Max 5MB - auto-compressed if larger)</p>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="proof-upload-input"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-3 text-xs h-9 font-semibold w-full sm:w-auto"
                          onClick={() => document.getElementById('proof-upload-input')?.click()}
                        >
                          Browse File
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        )}

        {/* Convocation Session Schedule Card */}
        <Card
          id="sessions-card"
          className={`border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl transition-all duration-200 relative ${
            attending === false ? 'opacity-50 pointer-events-none filter grayscale-[30%] select-none' : ''
          }`}
        >
          <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Convocation Sessions Schedule</span>
                </CardTitle>
                <CardDescription className="text-xs mt-0.5 leading-relaxed">
                  Review the convocation sessions below to check off the sessions you plan to attend in the academic procession.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isSessionsDone && attending === true && (
                  <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                )}
              </div>
            </div>
          </CardHeader>

          {/* DUAL VIEW: Mobile Touch Cards (sm:hidden) vs Desktop Table (hidden sm:block) */}

          {/* MOBILE TOUCH CARDS VIEW (< 640px) */}
          <div className="block sm:hidden p-3.5 space-y-3">
            {availableSessions.length > 0 ? (
              availableSessions.map((sess) => {
                const isChecked = selectedSessions.includes(sess.session_number);

                return (
                  <div
                    key={sess.session_number}
                    onClick={() => toggleSession(sess.session_number)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer space-y-2.5 ${
                      isChecked
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 shadow-sm ring-1 ring-blue-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    } ${isLockedOut || attending === false ? 'cursor-not-allowed opacity-90' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isLockedOut || attending === false}
                          onChange={() => {}}
                          className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 disabled:opacity-80 shrink-0"
                        />
                        <span className="font-extrabold text-sm text-blue-600 dark:text-blue-400">
                          Session {sess.session_number}
                        </span>
                      </div>
                      {isChecked && (
                        <Badge className="bg-blue-600 text-white font-bold text-[10px] px-2 py-0.5">
                          Selected
                        </Badge>
                      )}
                    </div>

                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 pl-7.5">
                      {sess.session_name || `Session ${sess.session_number}`}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 pl-7.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {sess.session_date ? (
                        <span>{sess.session_date} {sess.session_time ? `(${sess.session_time})` : ''}</span>
                      ) : (
                        <span className="text-slate-400 italic">Schedule TBD</span>
                      )}
                    </div>

                    {/* Mobile Collapsible Degrees Drawer */}
                    <div className="pl-7.5 pt-1">
                      {sess.degrees && sess.degrees.length > 0 ? (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (expandedSessions.includes(sess.session_number)) {
                                setExpandedSessions(expandedSessions.filter((s) => s !== sess.session_number));
                              } else {
                                setExpandedSessions([...expandedSessions, sess.session_number]);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition border border-slate-200 dark:border-slate-700 min-h-[36px]"
                          >
                            <span>{expandedSessions.includes(sess.session_number) ? 'Hide Degrees' : 'View Degrees'} ({sess.degrees.length})</span>
                            {expandedSessions.includes(sess.session_number) ? (
                              <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                            )}
                          </button>
                          {expandedSessions.includes(sess.session_number) && (() => {
                            const grouped: Record<string, any[]> = {};
                            sess.degrees.forEach((d: any) => {
                              const facName = d.faculty
                                ? (d.faculty.toLowerCase().startsWith('faculty') ? d.faculty : `Faculty of ${d.faculty}`)
                                : 'Faculty';
                              if (!grouped[facName]) grouped[facName] = [];
                              grouped[facName].push(d);
                            });

                            return (
                              <div className="mt-2 space-y-2 pl-2 border-l-2 border-blue-500/40 animate-in fade-in duration-150">
                                {Object.entries(grouped).map(([facName, degList]) => (
                                  <div key={facName} className="space-y-1">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
                                      {facName}
                                    </span>
                                    <div className="space-y-0.5 pl-2">
                                      {degList.map((d: any, idx: number) => (
                                        <div key={idx} className="text-slate-700 dark:text-slate-300 font-medium text-[11px] flex items-center gap-1.5">
                                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                                          <span>{d.name_en}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">
                          {[sess.faculty_1, sess.faculty_2].filter(Boolean).join(' & ') || 'No degrees assigned'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6 text-slate-500 text-xs">
                No convocation session schedule found.
              </div>
            )}
          </div>

          {/* DESKTOP TABLE VIEW (>= 640px) */}
          <div className="hidden sm:block p-0 overflow-x-auto">
            <Table className="w-full text-xs">
              <TableHeader className="bg-slate-50 dark:bg-slate-900/60">
                <TableRow>
                  <TableHead className="w-12 text-center font-bold">Attend</TableHead>
                  <TableHead className="font-bold">Session #</TableHead>
                  <TableHead className="font-bold">Session Name</TableHead>
                  <TableHead className="font-bold">Date & Time</TableHead>
                  <TableHead className="font-bold">Degrees / Programs</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availableSessions.length > 0 ? (
                  availableSessions.map((sess) => {
                    const isChecked = selectedSessions.includes(sess.session_number);

                    return (
                      <TableRow
                        key={sess.session_number}
                        onClick={() => toggleSession(sess.session_number)}
                        className={`transition cursor-pointer ${
                          isChecked
                            ? 'bg-blue-50/70 dark:bg-blue-950/40 font-medium'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                        } ${isLockedOut || attending === false ? 'cursor-not-allowed opacity-90' : ''}`}
                      >
                        <TableCell className="text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isLockedOut || attending === false}
                            onChange={() => {}}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 disabled:opacity-80"
                          />
                        </TableCell>
                        <TableCell className="font-bold text-sm text-blue-600 dark:text-blue-400">
                          Session {sess.session_number}
                        </TableCell>
                        <TableCell className="font-semibold text-slate-800 dark:text-slate-200">
                          {sess.session_name || `Session ${sess.session_number}`}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300">
                          {sess.session_date ? (
                            <span className="block">
                              {sess.session_date} {sess.session_time ? `(${sess.session_time})` : ''}
                            </span>
                          ) : (
                            <span className="text-slate-400">Schedule TBD</span>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300">
                          {sess.degrees && sess.degrees.length > 0 ? (
                            <div className="space-y-1.5 py-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (expandedSessions.includes(sess.session_number)) {
                                    setExpandedSessions(expandedSessions.filter((s) => s !== sess.session_number));
                                  } else {
                                    setExpandedSessions([...expandedSessions, sess.session_number]);
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
                              >
                                <span>{expandedSessions.includes(sess.session_number) ? 'Hide Degrees' : 'View Degrees'} ({sess.degrees.length})</span>
                                {expandedSessions.includes(sess.session_number) ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                                )}
                              </button>
                              {expandedSessions.includes(sess.session_number) && (() => {
                                const grouped: Record<string, any[]> = {};
                                sess.degrees.forEach((d: any) => {
                                  const facName = d.faculty
                                    ? (d.faculty.toLowerCase().startsWith('faculty') ? d.faculty : `Faculty of ${d.faculty}`)
                                    : 'Faculty';
                                  if (!grouped[facName]) grouped[facName] = [];
                                  grouped[facName].push(d);
                                });

                                return (
                                  <div className="mt-2.5 space-y-2.5 pl-1.5 border-l-2 border-blue-500/40 animate-in fade-in duration-150">
                                    {Object.entries(grouped).map(([facName, degList]) => (
                                      <div key={facName} className="space-y-1">
                                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
                                          {facName}
                                        </span>
                                        <div className="space-y-0.5 pl-2">
                                          {degList.map((d: any, idx: number) => (
                                            <div key={idx} className="text-slate-700 dark:text-slate-300 font-medium text-[11px] flex items-center gap-1.5">
                                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                                              <span>{d.name_en}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                );
                              })()}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">
                              {[sess.faculty_1, sess.faculty_2].filter(Boolean).join(' & ') || 'No degrees assigned'}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6 text-slate-500">
                      No convocation session schedule found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Form Section / Locked Summary View */}
        {isLockedOut ? (
          /* READ-ONLY LOCKED SUMMARY VIEW */
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl">
            <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Submitted Convocation Preferences Summary</span>
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Your submitted responses are locked. A summary of your responses is provided below.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 px-4 sm:px-6 pb-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 block mb-1 font-medium">Procession Attendance</span>
                  <Badge className={attending ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-500 text-white font-bold'}>
                    {attending ? 'Attending Procession' : 'Not Attending'}
                  </Badge>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 block mb-1 font-medium">Selected Cloak Type</span>
                  <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                    {attending ? (eligibleCloak || 'None') : 'None'}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 block mb-1 font-medium">Attending Sessions</span>
                  <span className="font-bold text-xs sm:text-sm text-blue-600 dark:text-blue-400">
                    {selectedSessions.length > 0
                      ? selectedSessions.sort((a,b)=>a-b).map(s => `Session ${s}`).join(', ')
                      : 'None Selected'}
                  </span>
                </div>
              </div>

              {profile?.requested_designation || profile?.requested_appointment_date ? (
                <div className="p-3.5 bg-amber-50/60 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800 space-y-1">
                  <span className="font-bold text-amber-900 dark:text-amber-300 block">Submitted Change Request Details:</span>
                  {profile.requested_designation && <div>Requested Designation: <span className="font-semibold">{profile.requested_designation}</span></div>}
                  {profile.requested_appointment_date && <div>Requested Appointment Date / Last Promotion Date: <span className="font-semibold">{formatDateDDMMYYYY(profile.requested_appointment_date)}</span></div>}
                  {profile.proof_document_path && (
                    <div className="pt-1">
                      <a href={profile.proof_document_path} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> View Uploaded Proof Document
                      </a>
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : (
          /* ACTIVE FORM EDITING VIEW */
          <form onSubmit={(e) => { e.preventDefault(); setShowConfirmModal(true); }} className="space-y-4 sm:space-y-6">
            {/* Cloak Selection Card */}
            <Card
              id="cloak-card"
              className={`border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-2xl transition-all duration-200 relative ${
                attending === false ? 'opacity-50 pointer-events-none filter grayscale-[30%] select-none' : ''
              }`}
            >
              <CardHeader className="pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                      <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Eligible Ceremonial Cloak Selection</span>
                    </CardTitle>
                    <CardDescription className="text-xs leading-relaxed mt-0.5">
                      Select your ceremonial cloak type for participating in the convocation procession.
                    </CardDescription>
                  </div>
                  {isCloakDone && attending !== false && (
                    <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 px-4 sm:px-6 pb-5 sm:pb-6">
                {['Ceremonial', 'Ph.D', 'Master', 'PG Diploma', 'Bachelor Degree'].map((cloak) => {
                  const isSelected = eligibleCloak === cloak;
                  const isHighlighted = isSelected && attending !== false;
                  return (
                    <button
                      key={cloak}
                      type="button"
                      disabled={attending === false}
                      onClick={() => {
                        setEligibleCloak(cloak);
                        if (attending === null) setAttending(true);
                      }}
                      className={`py-3 px-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition text-left flex items-center justify-between min-h-[48px] ${
                        isHighlighted
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      } ${attending === false ? 'disabled:opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <span className="truncate mr-1">{cloak}</span>
                      {isHighlighted && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Action Bar */}
            <div
              id="submit-section"
              className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3.5 sm:gap-4 bg-white dark:bg-slate-900 p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <div id="attendance-action-card" className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0">Selected Preference:</span>
                <Badge
                  className={
                    attending === true
                      ? 'bg-blue-600 text-white font-bold text-xs'
                      : attending === false
                      ? 'bg-red-600 text-white font-bold text-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium text-xs'
                  }
                >
                  {attending === true ? 'Attending Procession' : attending === false ? 'Not Attending' : 'Not Selected'}
                </Badge>
              </div>

              <Button
                type="submit"
                disabled={saving || !isAllDone}
                className={`w-full sm:w-auto h-11 sm:h-10 px-6 font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 rounded-xl min-h-[44px] ${
                  isAllDone ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20' : 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                }`}
              >
                <Lock className="w-4 h-4 shrink-0" />
                <span>Submit Convocation Response</span>
              </Button>
            </div>
          </form>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-900 transition-colors duration-200">
        <DeveloperCredits />
      </footer>

      {/* Floating Theme Toggle for Mobile Screens */}
      <div className="fixed bottom-5 right-5 z-50 sm:hidden">
        <ThemeToggle mode="single" />
      </div>
    </div>
  );
}

export default function StaffPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <StaffPortalContent />
    </Suspense>
  );
}
