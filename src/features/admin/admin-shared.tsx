// Helpers shared by the extracted admin tab components.
// These live at module level in src/app/admin/page.tsx; they are re-implemented here as
// re-exports so the tab components and the page stay in sync.
"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { useRef, useEffect } from "react";
import dynamic from "next/dynamic";

export const AdminLandingPage = dynamic(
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

export const AcademicStaffAdminManager = dynamic(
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

// ---------- date formatting ----------
export function formatSinhalaDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";
  const year = date.getUTCFullYear();
  const monthIdx = date.getUTCMonth();
  const day = date.getUTCDate();
  const sinhalaMonths = [
    "ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජුනි",
    "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්",
  ];
  return `${year} ${sinhalaMonths[monthIdx]} මස ${day} වන දින`;
}

export function formatTamilDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";
  const year = date.getUTCFullYear();
  const monthIdx = date.getUTCMonth();
  const day = date.getUTCDate();
  const tamilMonths = [
    "ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்",
    "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்",
  ];
  return `${year} ஆண்டு ${tamilMonths[monthIdx]} மாதம் ${day} நாள்`;
}

export function formatEnglishVerbalDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";

  const daysInWords = [
    "", "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth",
    "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth", "Sixteenth", "Seventeenth", "Eighteenth", "Nineteenth", "Twentieth",
    "Twenty First", "Twenty Second", "Twenty Third", "Twenty Fourth", "Twenty Fifth", "Twenty Sixth", "Twenty Seventh", "Twenty Eighth", "Twenty Ninth", "Thirtieth",
    "Thirty First",
  ];

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const numToWords = (num: number): string => {
    if (num >= 2000 && num < 3000) {
      const tens = num % 100;
      const tensWords = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
      ];
      const doubleTensWords = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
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

// ---------- infinite scroll sentinel ----------
export function InfiniteScrollSentinel({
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
