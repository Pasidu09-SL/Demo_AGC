'use client';

import React from 'react';
import { ALL_STAFF_DESIGNATIONS } from '@/lib/utils';

interface DesignationSelectProps {
  value: string;
  onChange: (value: string) => void;
  designations?: string[];
  required?: boolean;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function DesignationSelect({
  value,
  onChange,
  designations = ALL_STAFF_DESIGNATIONS,
  required = false,
  className = '',
  placeholder = 'Select Designation',
  disabled = false,
}: DesignationSelectProps) {
  const baseList = Array.isArray(designations) && designations.length > 0 ? designations : ALL_STAFF_DESIGNATIONS;

  // Include current value in options if not already in baseList to preserve existing records
  const optionsList = (value && value.trim() !== '' && !baseList.includes(value))
    ? [...baseList, value]
    : baseList;

  return (
    <select
      required={required}
      disabled={disabled}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-9 font-semibold ${className}`}
    >
      <option value="">{placeholder}</option>
      {optionsList.map((d) => (
        <option key={d} value={d}>
          {d}
        </option>
      ))}
    </select>
  );
}
