'use client';

import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import {
  X, GraduationCap, Award, CheckCircle2, Download, Copy, Share2, Sparkles, Building2, User, Printer, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DigitalPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: any;
  onTriggerConfetti?: () => void;
}

export function DigitalPassModal({ isOpen, onClose, profile, onTriggerConfetti }: DigitalPassModalProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const passRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && profile) {
      const qrData = JSON.stringify({
        id: profile.id,
        reg: profile.registration_no,
        index: profile.index_no,
        name: profile.name_with_initials,
        degree: profile.degree_code || profile.degree_name_en,
        year: profile.convocation_year || '2026',
        status: profile.verification_status,
      });

      QRCode.toDataURL(qrData, {
        width: 300,
        margin: 1.5,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrCodeUrl(url))
        .catch((err) => console.error('Failed to generate QR code:', err));
    }
  }, [isOpen, profile]);

  if (!isOpen || !profile) return null;

  const handleCopyShareText = () => {
    const text = `🎓 PROUD MOMENT! 🎓\nI am officially graduating with ${profile.degree_name_en || 'my Degree'} from Rajarata University of Sri Lanka (Class of 2026)! ✨\n\nRegistration No: ${profile.registration_no}\nFaculty: ${profile.faculty}\n\n#ClassOf2026 #Graduation2026 #RJT #Graduand`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 text-white my-auto">

        {/* Top Gold Shimmer Bar */}
        <div className="h-2 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-600 animate-pulse" />

        {/* Header Bar */}
        <div className="p-4 sm:p-6 border-b border-amber-500/20 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-wide flex items-center gap-1.5">
                <span>Official Convocation Pass</span>
                <Sparkles className="h-4 w-4 text-amber-400 animate-spin" />
              </h2>
              <p className="text-[11px] text-amber-400/80 font-medium">Digital Verification & Stage Entry Pass</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pass Card Area (Printable) */}
        <div ref={passRef} className="p-6 space-y-6 print:p-0 print:bg-white print:text-slate-900">

          {/* Holographic Border Card */}
          <div className="relative rounded-2xl p-6 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-500/40 shadow-xl overflow-hidden group">

            {/* Ambient Gold Glow & Metallic Grid Effect */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Card Header Stamp */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-[9px] uppercase font-black tracking-widest text-amber-400/90 block">
                  Rajarata University of Sri Lanka
                </span>
                <span className="text-xs font-bold text-white tracking-wider block">
                  25th General Convocation 2026
                </span>
              </div>
              <div className="px-2.5 py-1 bg-amber-500/15 border border-amber-500/40 rounded-full text-[10px] font-black text-amber-300 uppercase tracking-widest">
                OFFICIAL PASS
              </div>
            </div>

            {/* Graduand Profile & Info Grid */}
            <div className="mt-5 flex flex-col sm:flex-row items-center gap-5">
              {/* Photo */}
              <div className="relative shrink-0">
                {profile.profile_photo_path ? (
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-lg shadow-amber-500/20">
                    <img
                      src={profile.profile_photo_path}
                      alt={profile.name_with_initials}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-slate-800 border-2 border-amber-500/40 flex items-center justify-center text-slate-400">
                    <User className="h-10 w-10" />
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 p-1 bg-amber-500 text-slate-950 rounded-full shadow-md">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </div>
              </div>

              {/* Details */}
              <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
                <h3 className="text-lg font-black text-white leading-tight break-words">
                  {profile.name_with_initials}
                </h3>
                <p className="text-xs font-semibold text-amber-300/90 leading-snug break-words">
                  {profile.degree_name_en} ({profile.degree_type})
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] text-slate-300">
                  <span className="px-2 py-0.5 bg-slate-800/80 rounded-md border border-slate-700 font-mono font-bold">
                    Reg: {profile.registration_no}
                  </span>
                  {profile.index_no && (
                    <span className="px-2 py-0.5 bg-slate-800/80 rounded-md border border-slate-700 font-mono font-bold">
                      Index: {profile.index_no}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Session & Seating Info Row */}
            <div className="mt-5 p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl grid grid-cols-2 gap-3 text-center sm:text-left">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Faculty</span>
                <span className="text-xs font-bold text-slate-200 truncate block">{profile.faculty}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-amber-400 block">Verification Status</span>
                <span className="text-xs font-bold text-emerald-400 flex items-center justify-center sm:justify-start gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {profile.attendance_confirmed ? 'Confirmed' : 'Pending Confirmation'}
                </span>
              </div>
            </div>

            {/* Dynamic QR Code & Barcode Area */}
            <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
              <div className="text-left space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Digital Verification Code</span>
                <p className="text-[10px] text-slate-400 leading-tight max-w-[200px]">
                  Present this QR pass upon entry at the convocation hall registration desk.
                </p>
              </div>

              {qrCodeUrl && (
                <div className="p-1.5 bg-white rounded-xl shadow-md shrink-0 border border-amber-400/50">
                  <img src={qrCodeUrl} alt="Convocation QR Pass" className="w-20 h-20" />
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          {onTriggerConfetti && (
            <Button
              type="button"
              onClick={onTriggerConfetti}
              variant="outline"
              className="w-full sm:w-auto bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30 font-bold rounded-xl text-xs flex items-center justify-center gap-2 h-10"
            >
              <Sparkles className="h-4 w-4" />
              <span>Celebrate! 🎉</span>
            </Button>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              onClick={handleCopyShareText}
              variant="outline"
              className="flex-1 sm:flex-initial bg-slate-800 hover:bg-slate-700 text-white border-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 h-10"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400">Post Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Share Text</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 h-10 shadow-md"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Download</span>
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}
