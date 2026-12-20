'use client';

import React from 'react';
import { GraduationCap } from 'lucide-react';
import { ConvocationCountdown } from './ConvocationCountdown';

interface StudentHypeBannerProps {
  profile: any;
  attendingConvocation?: boolean | string | null;
}

export function StudentHypeBanner({ profile, attendingConvocation }: StudentHypeBannerProps) {
  if (!profile) return null;

  const currentAttendance = attendingConvocation !== undefined ? attendingConvocation : profile.attending_convocation;
  const isPostponing = currentAttendance === 'postponed';

  const firstName = profile.name_with_initials
    ? profile.name_with_initials.split('.').pop()?.trim() || profile.name_with_initials
    : 'Graduand';

  return (
    <div className="relative w-full rounded-3xl bg-slate-900 border-2 border-amber-500/40 p-6 sm:p-8 shadow-2xl overflow-hidden group">
      {/* Dynamic Gold Glow Background */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Subtle Pattern Grid overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#fbbf24_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">

        {/* Left Side: Avatar & Congratulatory Greeting */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
          {/* Avatar Ring */}
          <div className="relative shrink-0">
            {profile.profile_photo_path ? (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-amber-400/90 shadow-xl shadow-amber-500/25 ring-4 ring-amber-500/20">
                <img
                  src={profile.profile_photo_path}
                  alt={profile.name_with_initials}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-800 border-2 border-amber-400/90 flex items-center justify-center text-amber-400 shadow-xl ring-4 ring-amber-500/20">
                <GraduationCap className="h-10 w-10 sm:h-12 sm:w-12" />
              </div>
            )}
          </div>

          {/* Text Info */}
          <div className="space-y-1">
            <span className="text-xs sm:text-sm font-extrabold text-amber-400/90 uppercase tracking-wider block">
              Welcome Graduand! 
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">{firstName},</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-xl leading-relaxed pt-1">
              Congratulations on reaching your Graduation milestone! Your academic accomplishments in <span className="text-amber-300 font-bold">{profile.degree_name_en || 'your Degree Program'}</span> are verified and ready for the stage.
            </p>

            {!isPostponing && (profile.session_date || profile.session_name || profile.effective_session_number || profile.session_number) && (
              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-bold text-amber-300/90">
                <span className="bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                  <span className="text-amber-400 font-extrabold">
                    {profile.session_name || `Session ${profile.effective_session_number || profile.session_number || 1}`}
                  </span>
                  {profile.session_date && (
                    <>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-200">{profile.session_date}</span>
                    </>
                  )}
                  {profile.session_time && (
                    <span className="text-amber-300/80">({profile.session_time})</span>
                  )}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Countdown Ticker */}
        {profile.attendance_confirmed && !isPostponing && (
          <div className="flex flex-col items-center lg:items-end shrink-0 w-full lg:w-auto">
            <ConvocationCountdown targetDateStr={profile.session_datetime || null} />
          </div>
        )}

      </div>
    </div>
  );
}
