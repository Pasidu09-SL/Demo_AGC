'use client';

import React from 'react';
import { Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';

interface BatchProgressOverlayProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  currentCount: number;
  totalCount: number;
  currentItemName?: string;
  isComplete?: boolean;
  errorMsg?: string | null;
  onCancel?: () => void;
  onClose?: () => void;
}

export function BatchProgressOverlay({
  isOpen,
  title,
  subtitle = 'Processing batch request...',
  currentCount,
  totalCount,
  currentItemName,
  isComplete = false,
  errorMsg,
  onCancel,
  onClose,
}: BatchProgressOverlayProps) {
  if (!isOpen) return null;

  const percentage = totalCount > 0 ? Math.min(100, Math.round((currentCount / totalCount) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-[220] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-md p-6 overflow-hidden flex flex-col space-y-5 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {errorMsg ? (
              <div className="h-10 w-10 rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
            ) : isComplete ? (
              <div className="h-10 w-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            ) : (
              <div className="h-10 w-10 rounded-2xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                {title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {subtitle}
              </p>
            </div>
          </div>
          {(isComplete || errorMsg) && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close dialog"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Progress Bar & Stats */}
        {!errorMsg && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700 dark:text-slate-300">
                {currentCount} of {totalCount} Completed
              </span>
              <span className="text-blue-600 dark:text-blue-400 font-mono">
                {percentage}%
              </span>
            </div>

            {/* Bar Track */}
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-300 shadow-sm"
                style={{ width: `${percentage}%` }}
              />
            </div>

            {currentItemName && !isComplete && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono pt-1">
                Processing: <span className="text-slate-800 dark:text-slate-200 font-semibold">{currentItemName}</span>
              </p>
            )}
          </div>
        )}

        {/* Error Details if any */}
        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium">
            {errorMsg}
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2 flex justify-end gap-2">
          {!isComplete && !errorMsg && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel Process
            </button>
          )}
          {(isComplete || errorMsg) && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
