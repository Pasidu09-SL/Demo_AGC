'use client';

import { sitePath } from "@/sitePath";
import {demoFetch as fetch, readDemo, studentProfile} from "@/demo";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import dynamic from "next/dynamic";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ThemeToggle';
import { InfoTooltip } from '@/components/ui/tooltip';
import {
  GraduationCap, Loader2, User, Mail,
  MapPin, Phone, Award, Lock, CheckCircle2, AlertTriangle, AlertCircle, FileText, X, Upload, Building2, RefreshCw, LogOut, Eye, ExternalLink, Check, Calendar, Info, Minus
} from 'lucide-react';

import { formatDateDDMMYYYY, formatDateTimeDDMMYYYY } from '@/lib/utils';

const DeveloperCredits = dynamic(
  () => import('@/components/DeveloperCredits').then((mod) => mod.DeveloperCredits),
  { ssr: false }
);

const CelebrationConfetti = dynamic(
  () => import('@/components/CelebrationConfetti').then((mod) => mod.CelebrationConfetti),
  { ssr: false }
);
import { StudentHypeBanner } from '@/components/StudentHypeBanner';

export default function StudentDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Entrance celebration state
  const [confettiSignal, setConfettiSignal] = useState(0);

  // Form states
  const [nameCorrection, setNameCorrection] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [slipUrl, setSlipUrl] = useState<string | null>(null);
  const [correctionProofUrl, setCorrectionProofUrl] = useState<string | null>(null);
  const [attendingConvocation, setAttendingConvocation] = useState<boolean | string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Drag and Drop states
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isDraggingSlip, setIsDraggingSlip] = useState(false);
  const [isDraggingProof, setIsDraggingProof] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<{
    url: string;
    title: string;
    type: 'image' | 'pdf';
  } | null>(null);

  const openPreview = (url: string, title: string) => {
    const isPdf = url.startsWith("data:application/pdf;") || url.toLowerCase().endsWith('.pdf');
    setPreviewDoc({
      url,
      title,
      type: isPdf ? 'pdf' : 'image',
    });
  };

  const handleLogout = async () => {
    showConfirm(
      "Log Out",
      "Are you sure you want to log out of your student session?",
      async () => {
        try {
          await fetch('/api/student/auth/logout', { method: 'POST' });
        } catch (err) {
          console.error("Logout error:", err);
        } finally {
          router.push('/?error=logged_out');
        }
      },
      "Log Out",
      "danger"
    );
  };

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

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
        onConfirm();
        setConfirmDialog(null);
      },
    });
  };

  // Restore the saved form before painting a client-side portal switch.
  const fetchProfile = (isBackground = false) => {
    try {
      const student = studentProfile(readDemo());
      setProfile(student);
      if (!isBackground) {
        setNameCorrection(student.name_correction_request || '');
        setPhotoUrl(student.profile_photo_path || null);
        setSlipUrl(student.payment_slip_path || null);
        setCorrectionProofUrl(student.name_correction_proof_path || null);
        setAttendingConvocation(student.attending_convocation);
        // Trigger entrance confetti burst only if student has already submitted and is not postponing
        if (student.attendance_confirmed && student.attending_convocation !== 'postponed') {
          setConfettiSignal((prev) => prev + 1);
        }
      }
    } catch (err: any) {
      if (!isBackground) setError(err.message);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  React.useLayoutEffect(() => {
    fetchProfile();
  }, []);

  // Periodic real-time background sync for student status badge & profile updates
  useEffect(() => {
    if (!profile) return;
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchProfile(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [profile?.id]);

  useEffect(() => {
    if (saveSuccess) {
      const timer = setTimeout(() => setSaveSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [saveSuccess]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [error]);



  // Helper function to compress images using HTML5 Canvas in the browser
  const compressImage = (file: File, maxWidth: number, maxHeight: number, quality: number): Promise<File> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        return resolve(file);
      }

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return resolve(file);
          }

          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                return resolve(file);
              }
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            },
            'image/jpeg',
            quality
          );
        };
        img.onerror = () => resolve(file);
      };
      reader.onerror = () => resolve(file);
    });
  };

  // Handle uploading files (photo, payment slip, or correction proof)
  const handleUpload = async (file: File, type: 'photo' | 'slip' | 'correction_proof') => {
    let fileToUpload = file;
    if (file.type.startsWith('image/')) {
      try {
        if (type === 'photo') {
          // Profile photo: Max 800px width/height, 0.8 quality
          fileToUpload = await compressImage(file, 800, 800, 0.8);
        } else {
          // Payment slips / Proof docs: Max 1600px width/height, 0.75 quality (higher resolution for reading text)
          fileToUpload = await compressImage(file, 1600, 1600, 0.75);
        }
      } catch (err) {
        console.error("Client-side compression failed, uploading original:", err);
      }
    }

    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('type', type);

    const res = await fetch('/api/student/profile/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Upload of ${type} failed.`);
    }
    return data.url; // relative path, e.g. /uploads/...
  };

  const handlePhotoUpload = async (file: File) => {
    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const path = await handleUpload(file, 'photo');
      setPhotoUrl(path);

      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile_photo_path: path }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to auto-save profile photo.');
      setProfile(json.data);
      setSaveSuccess('Profile photo uploaded and saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSlipUpload = async (file: File) => {
    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const path = await handleUpload(file, 'slip');
      setSlipUrl(path);

      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_slip_path: path }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to auto-save payment slip.');
      setProfile(json.data);
      setSaveSuccess('Payment slip uploaded and saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCorrectionProofUpload = async (file: File) => {
    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const path = await handleUpload(file, 'correction_proof');
      setCorrectionProofUrl(path);

      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name_correction_proof_path: path }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save proof document.');
      setProfile(json.data);
      setSaveSuccess('Proof document uploaded and saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAttendanceChange = async (val: boolean | string | null) => {
    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attending_convocation: val }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to auto-save attendance preference.');
      setProfile(json.data);
      setAttendingConvocation(json.data.attending_convocation);
      setSaveSuccess('Attendance preference saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleNameCorrectionBlur = async () => {
    const trimmedVal = nameCorrection.trim() || null;
    const dbVal = profile?.name_correction_request || null;
    if (trimmedVal === dbVal) return;

    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name_correction_request: trimmedVal }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to auto-save name correction request.');
      setProfile(json.data);
      setNameCorrection(json.data.name_correction_request || '');
      setSaveSuccess('Spelling correction request saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleClearInputs = async () => {
    showConfirm(
      "Clear All Uploads & Inputs",
      "Are you sure you want to clear all your uploaded files and inputs? This action cannot be undone.",
      async () => {
        setSaving(true);
        setError(null);
        setSaveSuccess(null);
        try {
          const res = await fetch('/api/student/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              profile_photo_path: null,
              payment_slip_path: null,
              name_correction_request: null,
              name_correction_proof_path: null,
              attending_convocation: null,
            }),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || 'Failed to clear inputs.');
          setProfile(json.data);
          setPhotoUrl(null);
          setSlipUrl(null);
          setCorrectionProofUrl(null);
          setNameCorrection('');
          setAttendingConvocation(null);

          const photoInput = document.getElementById('photoUpload') as HTMLInputElement;
          const slipInput = document.getElementById('slipUpload') as HTMLInputElement;
          const proofInput = document.getElementById('proofUpload') as HTMLInputElement;
          if (photoInput) photoInput.value = '';
          if (slipInput) slipInput.value = '';
          if (proofInput) proofInput.value = '';

          setSaveSuccess('All inputs cleared successfully.');
        } catch (err: any) {
          setError(err.message);
        } finally {
          setSaving(false);
        }
      }
    );
  };

  const handleSubmitResponse = async () => {
    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attendance_confirmed: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to submit response.');
      setProfile(json.data);
      setSaveSuccess('Graduation response submitted successfully! Your profile is now locked in read-only mode.');
      if (json.data?.attending_convocation !== 'postponed' && attendingConvocation !== 'postponed') {
        setConfettiSignal((prev) => prev + 1);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      fetchProfile(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col items-center justify-center gap-4">
        <AlertTriangle className="h-10 w-10 text-red-500" />
        <p className="text-red-600 dark:text-red-400 font-semibold">{error || 'Could not load student profile. Please try logging in again.'}</p>
        <Button onClick={() => window.location.reload()} className="bg-blue-600">Retry</Button>
      </div>
    );
  }

  const isLocked = profile.attendance_confirmed;
  const hasNameCorrection = !!(nameCorrection && nameCorrection.trim() !== '');
  const hasAnyInput = !!photoUrl || !!slipUrl || hasNameCorrection || attendingConvocation !== null;

  const isPhotoDone = !!photoUrl;
  const isSlipDone = !!slipUrl;
  const isAttendanceDone = attendingConvocation !== null;
  const isProofDone = !hasNameCorrection || !!correctionProofUrl;
  const isAcademicDone = true;

  const completedStepsCount = [
    isAcademicDone,
    isPhotoDone,
    isSlipDone && isProofDone,
    isAttendanceDone
  ].filter(Boolean).length;

  const progressPercent = Math.round((completedStepsCount / 4) * 100);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col transition-colors duration-200">
      {/* Floating Toast Container */}
      <div className="fixed top-4 sm:top-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm z-[100] flex flex-col gap-3 pointer-events-none">
        {saveSuccess && (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-emerald-500/20 dark:border-emerald-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">Success</h4>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug">{saveSuccess}</p>
            </div>
            <button
              type="button"
              onClick={() => setSaveSuccess(null)}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-500/20 dark:border-red-500/35 shadow-2xl rounded-2xl p-4 flex items-start gap-3 w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300">
            <div className="p-1.5 bg-red-500/10 text-red-655 dark:text-red-400 rounded-lg border border-red-500/20">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-black tracking-wide text-slate-855 dark:text-white uppercase">Error</h4>
              <p className="text-xs font-semibold text-slate-655 dark:text-red-450 leading-snug whitespace-pre-wrap">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Top Navbar */}
      <header className="border-b border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 md:bg-white/70 md:dark:bg-slate-950/70 md:backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
          <img
            src={sitePath("/templates/RUSL.png")}
            alt="Rajarata University Emblem"
            className="h-8 sm:h-9.5 w-auto object-contain shrink-0"
          />
          <div className="h-7 sm:h-8 w-px bg-slate-200 dark:bg-slate-800 shrink-0 mx-0.5 sm:mx-1" />
          <div className="min-w-0">
            <span className="text-xs sm:text-sm md:text-base font-black tracking-wider text-slate-900 dark:text-white block uppercase whitespace-nowrap truncate">Graduation Portal</span>
            <span className="text-[8px] sm:text-[10px] font-bold tracking-wider text-slate-500 dark:text-slate-400 block uppercase whitespace-nowrap truncate mt-0.5">Rajarata University of Sri Lanka</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsProfileOpen(true)}
            title="Student Profile"
            className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-xl flex items-center justify-center"
          >
            <User className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Floating Centered Stepper Pill (Text + Circle Grid 100% Synced on Mobile) */}
      <div className="sticky top-[71px] sm:top-[77px] z-40 flex justify-center px-2 sm:px-4 py-1 sm:py-2 pointer-events-none drop-shadow-xl">
        <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-xl shadow-slate-900/20 dark:shadow-black/90 rounded-2xl sm:rounded-full px-3 sm:px-7 py-1.5 sm:py-3 flex flex-col sm:flex-row items-center justify-between sm:justify-center gap-1 sm:gap-5 overflow-visible max-w-[86vw] sm:max-w-full w-full sm:w-auto ring-1 ring-slate-900/10 dark:ring-slate-700/60">
          
          {/* Mobile Layout (Unified Equal 4-Column Grid - Compact) */}
          {(() => {
            const isPostponed = attendingConvocation === 'postponed';
            const isPhotoExempt = isPostponed && !isPhotoDone;
            const isSlipExempt = isPostponed && !isSlipDone;
            const isManuallyApproved = !!profile?.is_manually_approved;
            const isStudentSubmitted = isLocked && !isManuallyApproved;
            const isBlinkingSubmit = (isPostponed || (isPhotoDone && isSlipDone)) && isProofDone && isAttendanceDone && !isLocked;

            return (
              <div className="sm:hidden grid grid-cols-4 w-full relative">
                {/* Connecting Lines Behind Circles */}
                <div className="absolute bottom-[8px] left-[12.5%] right-[12.5%] flex items-center z-0">
                  <div className={`h-[2px] flex-1 transition-colors ${isPhotoDone ? 'bg-emerald-500' : isPhotoExempt ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                  <div className={`h-[2px] flex-1 transition-colors ${(isSlipDone && isProofDone) ? 'bg-emerald-500' : isSlipExempt ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                  <div className={`h-[2px] flex-1 transition-colors ${isAttendanceDone ? (isPostponed ? 'bg-purple-500' : 'bg-emerald-500') : 'bg-slate-200 dark:bg-slate-800'}`} />
                </div>

                {/* Stage 1 Node */}
                <div
                  onClick={() => document.getElementById('photo-upload-card')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex flex-col items-center justify-center cursor-pointer group z-10"
                >
                  <span className={`text-[8.5px] font-extrabold uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isPhotoDone ? 'text-emerald-600 dark:text-emerald-400' : isPhotoExempt ? 'text-purple-600 dark:text-purple-400 font-bold' : 'text-slate-800 dark:text-slate-200'}`}>
                    {isPhotoExempt ? 'Photo (Exempt)' : 'Photo'}
                  </span>
                  <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isPhotoDone
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : isPhotoExempt
                        ? 'bg-purple-500/20 text-purple-600 border border-purple-400 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500'
                        : 'bg-blue-600 text-white shadow-xs'
                    }`}>
                    {isPhotoDone ? <Check className="h-2.5 w-2.5" /> : isPhotoExempt ? <Minus className="h-2.5 w-2.5" /> : '1'}
                  </div>
                </div>

                {/* Stage 2 Node */}
                <div
                  onClick={() => document.getElementById('slip-upload-card')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex flex-col items-center justify-center cursor-pointer group z-10"
                >
                  <span className={`text-[8.5px] font-extrabold uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isSlipDone && isProofDone ? 'text-emerald-600 dark:text-emerald-400' : isSlipExempt ? 'text-purple-600 dark:text-purple-400 font-bold' : isPhotoDone ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    {isSlipExempt ? 'Slip (Exempt)' : 'Slip'}
                  </span>
                  <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isSlipDone && isProofDone
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : isSlipExempt
                        ? 'bg-purple-500/20 text-purple-600 border border-purple-400 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500'
                        : isPhotoDone ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                    {isSlipDone && isProofDone ? <Check className="h-2.5 w-2.5" /> : isSlipExempt ? <Minus className="h-2.5 w-2.5" /> : '2'}
                  </div>
                </div>

                {/* Stage 3 Node */}
                <div
                  onClick={() => document.getElementById('attendance-card')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex flex-col items-center justify-center cursor-pointer group z-10"
                >
                  <span className={`text-[8.5px] font-extrabold uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isAttendanceDone ? (isPostponed ? 'text-purple-600 dark:text-purple-400 font-bold' : 'text-emerald-600 dark:text-emerald-400') : (isPhotoDone && isSlipDone && isProofDone) ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    Attendance
                  </span>
                  <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isAttendanceDone
                      ? isPostponed ? 'bg-purple-600 text-white shadow-xs' : 'bg-emerald-500 text-white shadow-xs'
                      : (isPhotoDone && isSlipDone && isProofDone) ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                    {isAttendanceDone ? <Check className="h-2.5 w-2.5" /> : '3'}
                  </div>
                </div>

                {/* Stage 4 Node */}
                <div
                  onClick={() => document.getElementById('submit-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className={`flex flex-col items-center justify-center cursor-pointer group z-10 relative overflow-visible ${isBlinkingSubmit ? 'animate-pulse' : ''}`}
                >
                  <span className={`text-[8.5px] font-black uppercase tracking-wider mb-0.5 transition truncate max-w-full ${isStudentSubmitted
                      ? isPostponed
                        ? 'text-purple-600 dark:text-purple-400 font-bold'
                        : 'text-emerald-600 dark:text-emerald-400'
                      : isBlinkingSubmit
                        ? isPostponed
                          ? 'text-purple-600 dark:text-purple-400 font-black tracking-wide uppercase drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]'
                          : 'text-blue-600 dark:text-blue-400 font-black tracking-wide uppercase drop-shadow-[0_0_8px_rgba(59,130,246,0.7)]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}>
                    {isStudentSubmitted ? 'Submitted' : 'Submit'}
                  </span>
                  <div className={`w-4.5 h-4.5 rounded-full text-[9px] font-extrabold flex items-center justify-center transition shrink-0 ${isStudentSubmitted
                      ? isPostponed
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-emerald-500 text-white shadow-xs'
                      : isBlinkingSubmit
                        ? isPostponed
                          ? 'bg-purple-600 text-white ring-2 ring-purple-500/50 dark:ring-purple-400/60 shadow-md shadow-purple-500/50 scale-105'
                          : 'bg-blue-600 text-white ring-2 ring-blue-500/50 dark:ring-blue-400/60 shadow-md shadow-blue-500/50 scale-105'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                    {isStudentSubmitted ? <Check className="h-2.5 w-2.5" /> : '4'}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Desktop Layout (Inline Stepper Row) */}
          {(() => {
            const isPostponed = attendingConvocation === 'postponed';
            const isPhotoExempt = isPostponed && !isPhotoDone;
            const isSlipExempt = isPostponed && !isSlipDone;
            const isManuallyApproved = !!profile?.is_manually_approved;
            const isStudentSubmitted = isLocked && !isManuallyApproved;
            const isBlinkingSubmit = (isPostponed || (isPhotoDone && isSlipDone)) && isProofDone && isAttendanceDone && !isLocked;

            return (
              <div className="hidden sm:flex items-center justify-center gap-5">
                {/* Stage 1 */}
                <div
                  onClick={() => document.getElementById('photo-upload-card')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center gap-1.5 cursor-pointer group shrink-0"
                >
                  <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isPhotoDone
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : isPhotoExempt
                        ? 'bg-purple-500/20 text-purple-600 border border-purple-400 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500'
                        : 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                    }`}>
                    {isPhotoDone ? <Check className="h-3.5 w-3.5" /> : isPhotoExempt ? <Minus className="h-3.5 w-3.5" /> : '1'}
                  </div>
                  <span className={`text-xs font-bold transition ${isPhotoDone ? 'text-slate-700 dark:text-slate-300' : isPhotoExempt ? 'text-purple-600 dark:text-purple-400 font-bold' : 'text-slate-900 dark:text-white'}`}>
                    {isPhotoExempt ? 'Photo (Exempt)' : 'Profile Photo'}
                  </span>
                </div>

                <div className={`h-[2px] w-6 transition-colors ${isPhotoDone ? 'bg-emerald-500' : isPhotoExempt ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-800'}`} />

                {/* Stage 2 */}
                <div
                  onClick={() => document.getElementById('slip-upload-card')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center gap-1.5 cursor-pointer group shrink-0"
                >
                  <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isSlipDone && isProofDone
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : isSlipExempt
                        ? 'bg-purple-500/20 text-purple-600 border border-purple-400 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500'
                        : isPhotoDone ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                    {isSlipDone && isProofDone ? <Check className="h-3.5 w-3.5" /> : isSlipExempt ? <Minus className="h-3.5 w-3.5" /> : '2'}
                  </div>
                  <span className={`text-xs font-bold transition ${isSlipDone && isProofDone ? 'text-slate-700 dark:text-slate-300' : isSlipExempt ? 'text-purple-600 dark:text-purple-400 font-bold' : isPhotoDone ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                    {isSlipExempt ? 'Slip (Exempt)' : 'Payment Slip'}
                  </span>
                </div>

                <div className={`h-[2px] w-6 transition-colors ${(isSlipDone && isProofDone) ? 'bg-emerald-500' : isSlipExempt ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-800'}`} />

                {/* Stage 3 */}
                <div
                  onClick={() => document.getElementById('attendance-card')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center gap-1.5 cursor-pointer group shrink-0"
                >
                  <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isAttendanceDone
                      ? isPostponed ? 'bg-purple-600 text-white shadow-sm' : 'bg-emerald-500 text-white shadow-sm'
                      : (isPhotoDone && isSlipDone && isProofDone) ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                    {isAttendanceDone ? <Check className="h-3.5 w-3.5" /> : '3'}
                  </div>
                  <span className={`text-xs font-bold transition ${isAttendanceDone ? (isPostponed ? 'text-purple-600 dark:text-purple-400 font-bold' : 'text-slate-700 dark:text-slate-300') : (isPhotoDone && isSlipDone && isProofDone) ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                    Attendance
                  </span>
                </div>

                <div className={`h-[2px] w-6 transition-colors ${isAttendanceDone ? (isPostponed ? 'bg-purple-500' : 'bg-emerald-500') : 'bg-slate-200 dark:bg-slate-800'}`} />

                {/* Stage 4 */}
                <div
                  onClick={() => document.getElementById('submit-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className={`flex items-center gap-1.5 cursor-pointer group shrink-0 relative overflow-visible ${isBlinkingSubmit ? 'animate-pulse' : ''}`}
                >
                  <div className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition shrink-0 ${isStudentSubmitted
                      ? isPostponed
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-emerald-500 text-white shadow-sm'
                      : isBlinkingSubmit
                        ? isPostponed
                          ? 'bg-purple-600 text-white ring-4 ring-purple-500/50 dark:ring-purple-400/60 shadow-lg shadow-purple-500/50 scale-105'
                          : 'bg-blue-600 text-white ring-4 ring-blue-500/50 dark:ring-blue-400/60 shadow-lg shadow-blue-500/50 scale-105'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                    {isStudentSubmitted ? <Check className="h-3.5 w-3.5" /> : '4'}
                  </div>
                  <span className={`text-xs font-bold transition ${isStudentSubmitted
                      ? isPostponed
                        ? 'text-purple-600 dark:text-purple-400 font-bold'
                        : 'text-slate-700 dark:text-slate-300'
                      : isBlinkingSubmit
                        ? isPostponed
                          ? 'text-purple-600 dark:text-purple-400 font-black tracking-wide uppercase drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]'
                          : 'text-blue-600 dark:text-blue-400 font-black tracking-wide uppercase drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}>
                    {isStudentSubmitted ? 'Submitted' : 'Submit'}
                  </span>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Side Profile Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${isProfileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-slate-950/20 md:backdrop-blur-sm"
          onClick={() => setIsProfileOpen(false)}
        />

        {/* Drawer panel */}
        <div
          className={`relative w-80 max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out z-10 ${isProfileOpen ? 'translate-x-0' : 'translate-x-full'}`}
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Student Profile</h2>
              <button
                onClick={() => setIsProfileOpen(false)}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Avatar Circle */}
            <div className="flex flex-col items-center py-4">
              {photoUrl ? (
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-blue-500 shadow-md">
                  <img src={photoUrl} alt="Avatar" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700">
                  <User className="h-12 w-12" />
                </div>
              )}
              <h3 className="mt-4 text-center text-base font-bold text-slate-900 dark:text-white leading-tight">
                {profile.name_with_initials}
              </h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-wider text-center max-w-[90%] truncate">
                {profile.faculty}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 p-6 space-y-4 overflow-y-auto">
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Registration No</span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{profile.registration_no}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Index Number</span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{profile.index_no || "-"}</span>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Faculty</span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">{profile.faculty}</span>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-6 border-t border-slate-200 dark:border-slate-800">
            <Button
              onClick={handleLogout}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold h-10 rounded-xl text-xs flex items-center justify-center gap-2 shadow"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Canvas Confetti Explosion */}
      <CelebrationConfetti triggerSignal={confettiSignal} />

      {/* Main Panel */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-4 sm:space-y-6">

        {/* Gold Hero Banner */}
        <StudentHypeBanner profile={profile} attendingConvocation={attendingConvocation} />

        {/* Status Alerts Banners */}
        {profile?.is_manually_approved ? (
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl flex items-start gap-3.5">
            <div className="p-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-500/25">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-indigo-800 dark:text-indigo-300 text-sm">Profile Approved Manually by Examination Division</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Your graduation registration profile has been verified and manually approved by the Examination Division.
                {(profile.attending_convocation === 'postponed' || attendingConvocation === 'postponed')
                  ? ' Assigned attendance status: Postponed Convocation Year.'
                  : (profile.attending_convocation === 'false' || attendingConvocation === 'false')
                    ? ' Assigned attendance status: Not Attending (In Absentia).'
                    : (profile.attending_convocation === 'true' || attendingConvocation === 'true' || profile.attending_convocation === 'attending')
                      ? ' Assigned attendance status: Attending Convocation Day.'
                      : ' Assigned attendance status: Not Yet Decided.'}
              </p>
            </div>
          </div>
        ) : isLocked ? (
          profile?.attending_convocation === 'postponed' || attendingConvocation === 'postponed' ? (
            <div className="p-4 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-500/30 rounded-2xl flex items-start gap-3.5">
              <div className="p-2 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl border border-purple-500/25">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-purple-800 dark:text-purple-300 text-sm">Convocation Postponement Submitted (Read-Only)</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  You submitted your convocation postponement request on {formatDateTimeDDMMYYYY(profile.confirmed_at)}. Your record has been scheduled to transfer to next year's convocation cohort.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl flex items-start gap-3.5">
              <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-500/25">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">Graduation Profile Locked (Read-Only)</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  You submitted your response on {formatDateTimeDDMMYYYY(profile.confirmed_at)}. Your details have been submitted to the Exam Division for final review. Spell corrections or file modifications are disabled.
                </p>
              </div>
            </div>
          )
        ) : profile.verification_status === 'Name Correction Requested' ? (
          <div className="p-4 bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-200 dark:border-yellow-500/30 rounded-2xl flex items-start gap-3.5">
            <div className="p-2 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded-xl border border-yellow-500/25">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-yellow-800 dark:text-yellow-300 text-sm">Revision Needed / Action Required</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                The Exam Division requested revisions. Your profile has been unlocked. Please re-check your spelling correction request and upload documents before confirming attendance again.
              </p>
            </div>
          </div>
        ) : profile.verification_status === 'Approved' ? (
          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-500/30 rounded-2xl flex items-start gap-3.5">
            <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl border border-blue-500/25">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-blue-800 dark:text-blue-300 text-sm">Verified & Approved</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Your submitted profile and corrections have been verified and approved by the Exam Division. Your Certificate serial allocation is finalized.
              </p>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Column 1 & 2: Details Grid */}
          <div className="lg:col-span-2 space-y-6">
            <Card id="academic-details-card" className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
                  <span>Academic Details</span>
                  <InfoTooltip content="These official academic details are retrieved from your faculty records. Contact the Exam Division if you see discrepancies." />
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Official enrollment data imported from Faculty list.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Registration No</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">{profile.registration_no}</span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Index No</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">{profile.index_no || "-"}</span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900 md:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Name with Initials</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200 break-words whitespace-normal leading-relaxed block">{profile.name_with_initials}</span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900 md:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Full Name</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200 break-words whitespace-normal leading-relaxed block">{profile.full_name}</span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Degree (Course)</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">{profile.degree_name_en} ({profile.degree_type})</span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Final GPA</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-2">
                    <Award className="h-4 w-4 text-blue-500" />
                    {profile.gpa !== null && profile.gpa !== undefined ? profile.gpa : "-"}
                  </span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Degree Classification (Class)</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">{profile.class}</span>
                </div>
                <div className="space-y-1.5 p-3.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Effective Date</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">
                    {formatDateDDMMYYYY(profile.effective_date)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-955 dark:text-white flex items-center gap-2">
                  <span>Personal Contact Information</span>
                  <InfoTooltip content="Your contact details are used for courier deliveries, graduation communications, and certificate coordination." />
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Addresses and contact numbers verified for graduation correspondence.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <Mail className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Email Address</span>
                    <span className="text-xs text-slate-800 dark:text-slate-300 break-all block">{profile.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <Phone className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Contact Phone Number</span>
                    <span className="text-xs text-slate-800 dark:text-slate-300 break-all block">{profile.contact_no}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900">
                  <MapPin className="h-4 w-4 text-slate-400 dark:text-slate-500 mt-1 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Mailing Address</span>
                    <span className="text-xs text-slate-800 dark:text-slate-300 break-words whitespace-normal leading-relaxed block">{profile.address}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Exam Division Contact (shown below contact card) - Desktop Only */}
            <div className="hidden lg:block">
              <Card className="border-blue-200 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/20 rounded-2xl shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold text-blue-800 dark:text-blue-300 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>Exam Division</span>
                  </CardTitle>
                  <CardDescription className="text-[11px] text-blue-600/70 dark:text-blue-400/70">
                    Contact us for assistance with your graduation registration.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <div>
                      <span className="text-[9px] uppercase font-bold text-blue-500/80 block">Phone</span>
                      <span className="text-xs">Demo only</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <div>
                      <span className="text-[9px] uppercase font-bold text-blue-500/80 block">Email</span>
                      <a href="mailto:exam@example.test" className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline">exam@example.test</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Lock className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[9px] uppercase font-bold text-blue-500/80 block">Office Hours</span>
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">Mon – Fri: 8:30 AM – 4:30 PM</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Column 3: Uploads and Action Items */}
          <div className="space-y-6">

            {/* Upload Profile Photo */}
            <Card id="photo-upload-card" className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold text-slate-955 dark:text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span>Profile Photo</span>
                    <InfoTooltip content="Upload a formal passport-sized photograph. Needs a light plain background, clear face visibility, and formal attire. Required for verification." />
                  </span>
                  {photoUrl ? (
                    <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                  ) : attendingConvocation === 'postponed' ? (
                    <Badge variant="outline" className="text-purple-600 border-purple-200 dark:border-purple-800 text-[10px]">Exempt (Postponed)</Badge>
                  ) : (
                    <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px] font-bold">* Required</Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Official JPEG/PNG image (max 2MB).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {attendingConvocation === 'postponed' && (
                  <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-500/30 rounded-xl flex items-start gap-2.5">
                    <Info className="h-4 w-4 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-purple-800 dark:text-purple-300 font-medium leading-relaxed">
                      Profile photo upload is optional for students postponing their convocation year.
                    </p>
                  </div>
                )}
                <div className="p-3 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 dark:border-blue-500/20 rounded-xl text-[12px] text-slate-655 dark:text-slate-405 leading-relaxed">
                  <strong className="text-blue-600 dark:text-blue-400 block mb-1">Photo Requirements:</strong>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
                    <li>Formal passport-sized color photo</li>
                    <li>Plain white or light blue background</li>
                    <li>Face fully visible (no masks, hats, or sunglasses)</li>
                    <li>Formal attire (collared shirt/blazer)</li>
                    <li>Selfies, casual, or cropped photos will be rejected</li>
                  </ul>
                </div>

                {photoUrl ? (
                  <div
                    onClick={() => openPreview(photoUrl, "Profile Photo Preview")}
                    className="relative aspect-square w-32 mx-auto rounded-full overflow-hidden border-2 border-blue-500 bg-slate-900 flex items-center justify-center cursor-pointer group shadow-md"
                  >
                    <img src={photoUrl} alt="Profile preview" className="object-cover w-full h-full group-hover:opacity-80 transition" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Eye className="h-6 w-6 text-white" />
                    </div>
                  </div>
                ) : (
                  <div className="aspect-square w-32 mx-auto rounded-full bg-slate-100 dark:bg-slate-955 border border-dashed border-slate-300 dark:border-slate-800 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                    <User className="h-10 w-10" />
                    <span className="text-[10px] mt-1">No Photo</span>
                  </div>
                )}

                {!isLocked && (
                  <div className="space-y-2">
                    <Label
                      htmlFor="photoUpload"
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingPhoto(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingPhoto(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingPhoto(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handlePhotoUpload(file);
                      }}
                      className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 cursor-pointer transition group text-center ${isDraggingPhoto
                          ? "border-blue-500 bg-blue-500/10 scale-[1.02] shadow-xl ring-4 ring-blue-500/30 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/50 dark:bg-slate-950/20 hover:bg-blue-50/10 dark:hover:bg-blue-950/10"
                        }`}
                    >
                      <Upload className={`h-5 w-5 transition mb-2 ${isDraggingPhoto ? "text-blue-600 scale-125 animate-bounce" : "text-slate-400 group-hover:text-blue-500 dark:text-slate-600 animate-pulse"}`} />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-350">
                        {isDraggingPhoto
                          ? "Drop Photo Here to Upload!"
                          : saving
                            ? "Uploading..."
                            : photoUrl
                              ? "Change Photo (or Drag & Drop)"
                              : "Upload Profile Photo (or Drag & Drop)"}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        PNG or JPEG up to 2MB
                      </span>
                      <input
                        id="photoUpload"
                        type="file"
                        disabled={saving}
                        accept=".png, .jpg, .jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUpload(file);
                        }}
                        className="hidden"
                      />
                    </Label>

                    {photoUrl && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          showConfirm(
                            "Remove Profile Photo",
                            "Remove profile photo?",
                            async () => {
                              setSaving(true);
                              try {
                                const res = await fetch('/api/student/profile', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ profile_photo_path: null }),
                                });
                                if (!res.ok) throw new Error();
                                setPhotoUrl(null);
                                const input = document.getElementById('photoUpload') as HTMLInputElement;
                                if (input) input.value = '';
                              } catch {
                                setError('Failed to remove profile photo.');
                              } finally {
                                setSaving(false);
                              }
                            }
                          );
                        }}
                        className="w-full border-slate-200 dark:border-slate-800 text-xs font-semibold h-8 rounded-lg mt-2 text-red-500 hover:bg-red-55 dark:hover:bg-red-950/20"
                      >
                        Remove Photo
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upload Payment Slip */}
            <Card id="slip-upload-card" className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold text-slate-955 dark:text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span>Graduation Payment Slip</span>
                    <InfoTooltip content="Upload the official payment slip or bank receipt confirming the graduation registration fee. PDF, JPG, or PNG up to 2MB." />
                  </span>
                  {slipUrl ? (
                    <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                  ) : attendingConvocation === 'postponed' ? (
                    <Badge variant="outline" className="text-purple-600 border-purple-200 dark:border-purple-800 text-[10px]">Exempt (Postponed)</Badge>
                  ) : (
                    <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px] font-bold">* Required</Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  PDF/JPEG receipt of registration fee (max 2MB).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {attendingConvocation === 'postponed' ? (
                  <div className="p-3.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-500/30 rounded-xl flex items-start gap-2.5">
                    <Info className="h-4 w-4 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-purple-800 dark:text-purple-300 font-medium leading-relaxed">
                      Students postponing their convocation to the next convocation year are exempt from paying the graduation registration fee for the current year. Payment slip upload is not required.
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                    <div className="text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                      <strong className="font-bold block text-amber-800 dark:text-amber-300 mb-0.5">Planning to Postpone Your Convocation Year?</strong>
                      If you intend to postpone your graduation to next year, <strong>you do NOT need to pay any registration fee for the current convocation year</strong>. Please select the <strong>"Postpone Year"</strong> option under Convocation Attendance below before initiating bank payment.
                    </div>
                  </div>
                )}
                {slipUrl ? (
                  <div className="p-3 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-900 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 min-w-0">
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="text-xs font-semibold truncate">Payment Receipt Uploaded</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPreview(slipUrl, "Graduation Payment Receipt")}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0 bg-blue-50 dark:bg-blue-950/40 px-2 py-1 rounded-md border border-blue-500/20"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Preview</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-100/50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 text-center rounded-xl text-xs text-slate-400 dark:text-slate-600">
                    No payment slip uploaded.
                  </div>
                )}

                {!isLocked && (
                  <div className="space-y-2">
                    <Label
                      htmlFor="slipUpload"
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingSlip(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingSlip(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingSlip(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleSlipUpload(file);
                      }}
                      className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 cursor-pointer transition group text-center ${isDraggingSlip
                          ? "border-blue-500 bg-blue-500/10 scale-[1.02] shadow-xl ring-4 ring-blue-500/30 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/50 dark:bg-slate-950/20 hover:bg-blue-50/10 dark:hover:bg-blue-950/10"
                        }`}
                    >
                      <Upload className={`h-5 w-5 transition mb-2 ${isDraggingSlip ? "text-blue-600 scale-125 animate-bounce" : "text-slate-400 group-hover:text-blue-500 dark:text-slate-600 animate-pulse"}`} />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-350">
                        {isDraggingSlip
                          ? "Drop Slip Here to Upload!"
                          : saving
                            ? "Uploading..."
                            : slipUrl
                              ? "Change Slip (or Drag & Drop)"
                              : "Upload Payment Slip (or Drag & Drop)"}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        PDF, PNG or JPEG up to 2MB
                      </span>
                      <input
                        id="slipUpload"
                        type="file"
                        disabled={saving}
                        accept=".png, .jpg, .jpeg, .pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleSlipUpload(file);
                        }}
                        className="hidden"
                      />
                    </Label>

                    {slipUrl && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          showConfirm(
                            "Remove Payment Slip",
                            "Remove payment slip?",
                            async () => {
                              setSaving(true);
                              try {
                                const res = await fetch('/api/student/profile', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ payment_slip_path: null }),
                                });
                                if (!res.ok) throw new Error();
                                setSlipUrl(null);
                                const input = document.getElementById('slipUpload') as HTMLInputElement;
                                if (input) input.value = '';
                              } catch {
                                setError('Failed to remove payment slip.');
                              } finally {
                                setSaving(false);
                              }
                            }
                          );
                        }}
                        className="w-full border-slate-200 dark:border-slate-800 text-xs font-semibold h-8 rounded-lg mt-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        Remove Slip
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Spelling Correction Request */}
            <Card id="name-correction-card" className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold text-slate-955 dark:text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span>Spelling Correction Request</span>
                    <InfoTooltip content="If your name in the official records has spelling mistakes, enter the correct spelling here. Revisions require Exam Division verification." />
                  </span>
                  {hasNameCorrection ? (
                    <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                  ) : (
                    <Badge variant="outline" className="text-slate-400 border-slate-200 dark:border-slate-800 text-[10px]">Optional</Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Request changes to your name in the certificate.</span>
                  {nameCorrection && !isLocked && (
                    <button
                      type="button"
                      onClick={async () => {
                        setNameCorrection('');
                        setSaving(true);
                        try {
                          await fetch('/api/student/profile', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ name_correction_request: null }),
                          });
                        } catch {
                          setError('Failed to clear name correction.');
                        } finally {
                          setSaving(false);
                        }
                      }}
                      className="text-[10px] font-bold text-red-500 hover:underline"
                    >
                      Clear Request
                    </button>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="nameCorrection" className="text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-wider">Requested Spelling</Label>
                  <Input
                    id="nameCorrection"
                    type="text"
                    disabled={isLocked || saving}
                    value={nameCorrection}
                    onChange={(e) => setNameCorrection(e.target.value)}
                    onBlur={handleNameCorrectionBlur}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleNameCorrectionBlur();
                      }
                    }}
                    placeholder="Enter correct name layout..."
                    className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-300 text-xs focus:border-blue-500 rounded-lg h-9"
                  />
                </div>

                {/* Proof Document Upload — visible when name correction is entered */}
                {hasNameCorrection && !isLocked && (
                  <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <Label className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Faculty-Issued Proof Document <span className="text-red-500">*</span>
                      </Label>
                      {correctionProofUrl && (
                        <button
                          type="button"
                          onClick={() => openPreview(correctionProofUrl, "Name Correction Proof Document")}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <Eye className="h-3 w-3" />
                          <span>View Proof</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500 leading-snug">
                      Upload an official document from your faculty confirming the correct spelling of your name.
                    </p>

                    {correctionProofUrl ? (
                      <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                          <FileText className="h-3.5 w-3.5 shrink-0" />
                          <span className="text-[11px] font-semibold">Proof document uploaded</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            showConfirm(
                              "Remove Proof Document",
                              "Remove proof document?",
                              async () => {
                                setSaving(true);
                                try {
                                  const res = await fetch('/api/student/profile', {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ name_correction_proof_path: null }),
                                  });
                                  if (!res.ok) throw new Error();
                                  setCorrectionProofUrl(null);
                                  const input = document.getElementById('proofUpload') as HTMLInputElement;
                                  if (input) input.value = '';
                                } catch {
                                  setError('Failed to remove proof document.');
                                } finally {
                                  setSaving(false);
                                }
                              }
                            );
                          }}
                          className="text-red-500 hover:text-red-750 dark:hover:text-red-300 text-[10px] font-bold transition"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <Label
                        htmlFor="proofUpload"
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDraggingProof(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDraggingProof(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDraggingProof(false);
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleCorrectionProofUpload(file);
                        }}
                        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 cursor-pointer transition group text-center ${isDraggingProof
                            ? "border-amber-500 bg-amber-500/10 scale-[1.02] shadow-xl ring-4 ring-amber-500/30 dark:bg-amber-950/40"
                            : "border-amber-300 dark:border-amber-700/50 hover:border-amber-500 bg-amber-50/30 dark:bg-amber-950/10 hover:bg-amber-50/60"
                          }`}
                      >
                        <Upload className={`h-4 w-4 transition mb-1.5 ${isDraggingProof ? "text-amber-600 scale-125 animate-bounce" : "text-amber-400 group-hover:text-amber-600"}`} />
                        <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                          {isDraggingProof
                            ? 'Drop Proof Document Here!'
                            : saving
                              ? 'Uploading...'
                              : 'Upload Proof Document (or Drag & Drop)'}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">PDF, PNG or JPEG up to 2MB</span>
                        <input
                          id="proofUpload"
                          type="file"
                          disabled={saving}
                          accept=".png,.jpg,.jpeg,.pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleCorrectionProofUpload(file);
                          }}
                          className="hidden"
                        />
                      </Label>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Convocation Attendance Choice (Moved to bottom) */}
            <Card id="attendance-card" className="border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-900/30 md:backdrop-blur-md rounded-2xl shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold text-slate-955 dark:text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span>Convocation Attendance</span>
                    <InfoTooltip content="Confirming your attendance is critical for seating arrangements and certificate preparation. In absentia certificates will be dispatched later." />
                  </span>
                  {profile?.is_manually_approved ? (
                    <div className="flex items-center gap-1.5">
                      <Badge className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30 text-[10px] font-bold">Approved Manually</Badge>
                      {attendingConvocation !== null && attendingConvocation !== undefined && (
                        <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        </div>
                      )}
                    </div>
                  ) : attendingConvocation !== null && attendingConvocation !== undefined ? (
                    <div className="p-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20 shrink-0" title="Completed">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                  ) : (
                    <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px] font-bold">* Required</Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Confirm whether you will attend the convocation day.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Attending Card */}
                  <button
                    type="button"
                    disabled={isLocked || saving}
                    onClick={() => handleAttendanceChange(true)}
                    className={`p-4 rounded-xl border text-left transition flex flex-col justify-between min-h-[6.5rem] relative ${attendingConvocation === true || attendingConvocation === 'true'
                        ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10 text-slate-900 dark:text-white ring-1 ring-blue-500"
                        : "border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900/10 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-400"
                      } ${isLocked ? "cursor-not-allowed opacity-75" : "cursor-pointer"}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-1.5 bg-blue-600/10 text-blue-600 dark:text-blue-500 rounded-lg border border-blue-500/20">
                        <User className="h-4 w-4" />
                      </div>
                      {(attendingConvocation === true || attendingConvocation === 'true') && (
                        <div className="h-5 w-5 bg-blue-500 text-white rounded-full flex items-center justify-center">
                          <CheckCircle2 className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="block text-xs font-bold mt-2">In Person</span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">I will attend convocation.</span>
                    </div>
                  </button>

                  {/* In Absentia Card */}
                  <button
                    type="button"
                    disabled={isLocked || saving}
                    onClick={() => handleAttendanceChange(false)}
                    className={`p-4 rounded-xl border text-left transition flex flex-col justify-between min-h-[6.5rem] relative ${attendingConvocation === false || attendingConvocation === 'false'
                        ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10 text-slate-900 dark:text-white ring-1 ring-blue-500"
                        : "border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900/10 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-400"
                      } ${isLocked ? "cursor-not-allowed opacity-75" : "cursor-pointer"}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-1.5 bg-amber-600/10 text-amber-600 dark:text-amber-500 rounded-lg border border-amber-500/20">
                        <Mail className="h-4 w-4" />
                      </div>
                      {(attendingConvocation === false || attendingConvocation === 'false') && (
                        <div className="h-5 w-5 bg-blue-500 text-white rounded-full flex items-center justify-center">
                          <CheckCircle2 className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="block text-xs font-bold mt-2">In Absentia</span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Receive certificate by mail.</span>
                    </div>
                  </button>

                  {/* Postpone Card */}
                  <button
                    type="button"
                    disabled={isLocked || saving}
                    onClick={() => handleAttendanceChange('postponed')}
                    className={`p-4 rounded-xl border text-left transition flex flex-col justify-between min-h-[6.5rem] relative ${attendingConvocation === 'postponed'
                        ? "border-purple-500 bg-purple-500/5 dark:bg-purple-500/10 text-slate-900 dark:text-white ring-1 ring-purple-500"
                        : "border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900/10 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-400"
                      } ${isLocked ? "cursor-not-allowed opacity-75" : "cursor-pointer"}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-1.5 bg-purple-600/10 text-purple-600 dark:text-purple-500 rounded-lg border border-purple-500/20">
                        <Calendar className="h-4 w-4" />
                      </div>
                      {attendingConvocation === 'postponed' && (
                        <div className="h-5 w-5 bg-purple-500 text-white rounded-full flex items-center justify-center">
                          <CheckCircle2 className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="block text-xs font-bold mt-2 text-purple-700 dark:text-purple-300">Postpone Year</span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Graduate next year (No fee required).</span>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Core Action buttons */}
            {!isLocked && (
              <div id="submit-section" className="space-y-3 pt-2">
                <div className="flex items-center gap-1.5 pl-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Confirm & Submit Registration</span>
                  <InfoTooltip content="Submitting your response locks this dashboard and drafts your graduation records. Ensure uploaded files and spelling corrections are fully finalized." />
                </div>
                {(() => {
                  const isPostponed = attendingConvocation === 'postponed';
                  const isReadyToSubmit = (isPostponed || (!!photoUrl && !!slipUrl)) && (!hasNameCorrection || !!correctionProofUrl) && attendingConvocation !== null && !saving && !isLocked;

                  return (
                    <Button
                      onClick={() => {
                        showConfirm(
                          "Submit Response",
                          isPostponed
                            ? "Are you sure you want to submit your postponement request for this convocation year?"
                            : "Are you sure you want to submit? Once submitted, you will not be able to make any further changes.",
                          () => {
                            handleSubmitResponse();
                          }
                        );
                      }}
                      disabled={
                        saving ||
                        attendingConvocation === null ||
                        (attendingConvocation !== 'postponed' && (!photoUrl || !slipUrl)) ||
                        (hasNameCorrection && !correctionProofUrl)
                      }
                      className={`w-full font-bold h-11 rounded-xl text-xs transition-all relative shadow-lg disabled:opacity-50 ${
                        isPostponed
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/20'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                      }`}
                    >
                      {saving ? (
                        <Loader2 className="h-4 w-4 animate-spin text-white mx-auto" />
                      ) : (
                        'Submit Response'
                      )}
                      {attendingConvocation === null ? (
                        <span className="block text-[8px] text-blue-300 font-normal mt-0.5">(Choose attendance option to enable)</span>
                      ) : attendingConvocation !== 'postponed' && (!photoUrl || !slipUrl) ? (
                        <span className="block text-[8px] text-blue-300 font-normal mt-0.5">(Upload documents to enable)</span>
                      ) : (hasNameCorrection && !correctionProofUrl) ? (
                        <span className="block text-[8px] text-blue-300 font-normal mt-0.5">(Upload proof document for name change to enable)</span>
                      ) : isPostponed ? (
                        <span className="block text-[8px] text-purple-200 font-normal mt-0.5">(Ready to submit postponement request)</span>
                      ) : null}
                    </Button>
                  );
                })()}


                {hasAnyInput && (
                  <Button
                    onClick={handleClearInputs}
                    disabled={saving}
                    variant="outline"
                    className="w-full border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-655 dark:text-red-400 font-bold h-10 rounded-xl text-xs transition"
                  >
                    Clear All Inputs
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Exam Division Contact - Mobile Only */}
        <div className="block lg:hidden mt-6">
          <Card className="border-blue-200 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/20 rounded-2xl shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-blue-800 dark:text-blue-300 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Exam Division</span>
              </CardTitle>
              <CardDescription className="text-[11px] text-blue-600/70 dark:text-blue-400/70">
                Contact us for assistance with your graduation registration.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-blue-500/80 block">Phone</span>
                  <span className="text-xs">Demo only</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-blue-500/80 block">Email</span>
                  <a href="mailto:exam@example.test" className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline">exam@example.test</a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Lock className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-blue-500/80 block">Office Hours</span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">Mon – Fri: 8:30 AM – 4:30 PM</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-900 transition-colors duration-200">
        <DeveloperCredits />
      </footer>

      {/* Floating Theme Toggle for Mobile Screens */}
      <div className="fixed bottom-6 right-6 z-50 sm:hidden">
        <ThemeToggle mode="single" />
      </div>

      {/* Lightbox Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-5 w-5 text-blue-500 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{previewDoc.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition border border-blue-500/20"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Fullscreen</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            {/* Modal Body */}
            <div className="flex-1 p-4 sm:p-6 overflow-auto flex items-center justify-center bg-slate-100 dark:bg-slate-950/60 min-h-[300px]">
              {previewDoc.type === 'pdf' ? (
                <iframe
                  src={previewDoc.url}
                  className="w-full h-[65vh] rounded-xl border border-slate-200 dark:border-slate-800 shadow"
                  title={previewDoc.title}
                />
              ) : (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.title}
                  className="max-h-[65vh] w-auto object-contain rounded-xl shadow-lg border border-slate-200 dark:border-slate-800"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md mx-6 rounded-2xl relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black text-slate-955 dark:text-white uppercase tracking-wider">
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

    </div>
  );
}
