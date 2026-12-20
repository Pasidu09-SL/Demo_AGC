"use client";

import { sitePath } from "@/sitePath";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight, BadgeCheck, BookOpen, Check, ChevronUp, GraduationCap,
  LayoutDashboard, LayoutGrid, LogIn, RotateCcw, Users,
} from "lucide-react";
import { storageKey } from "@/demo";

const portals = [
  { href: "/", label: "Sign in", icon: LogIn },
  { href: "/admin/", label: "Admin console", icon: LayoutDashboard },
  { href: "/staff/", label: "Staff portal", icon: Users },
  { href: "/student/", label: "Student registration", icon: GraduationCap },
  { href: "/academic-staff/", label: "Academic staff", icon: BookOpen },
  { href: "/verify/", label: "Verify · 20260001", icon: BadgeCheck },
];

function resetDemo() {
  sessionStorage.removeItem(storageKey);
  sessionStorage.removeItem("staff_procession_prefixes");
  location.assign(sitePath("/"));
}

export default function DemoMenu() {
  const path = usePathname().replace(/\/$/, "");

  return (
    <details className="group fixed bottom-3 right-3 z-[9999] max-h-[calc(100dvh-1.5rem)] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-950 text-sm text-white shadow-xl">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold hover:bg-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-400 [&::-webkit-details-marker]:hidden">
        <LayoutGrid size={16} className="text-blue-300" />
        Demo · Switch portal
        <ChevronUp size={16} className="ml-auto transition-transform group-open:rotate-180" />
      </summary>
      <div className="w-72 max-w-full space-y-3 border-t border-slate-800 p-3">
        <nav aria-label="Demo portals" className="grid gap-2">
          {portals.map(({ href, label, icon: Icon }) => {
            const active = href === path + "/";
            return (
              <Link
                prefetch={true}
                onClick={(event) => {
                  const menu = event.currentTarget.closest("details");
                  if (menu) menu.open = false;
                }}
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 font-medium text-white transition-colors hover:border-blue-400 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-blue-300 aria-[current=page]:border-blue-400 aria-[current=page]:bg-blue-600"
              >
                <Icon size={18} />
                {label}
                {active ? <Check size={16} className="ml-auto" /> : <ArrowRight size={16} className="ml-auto text-slate-300" />}
              </Link>
            );
          })}
        </nav>
        <p className="px-1 text-xs leading-5 text-slate-300">
          Sample data only. Changes stay in this tab. Use fictional details.
        </p>
        <button
          type="button"
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-300"
          onClick={resetDemo}
        >
          <RotateCcw size={15} /> Reset demo
        </button>
      </div>
    </details>
  );
}
