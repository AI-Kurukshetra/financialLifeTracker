"use client";

import type { ReactNode } from "react";

interface Option {
  label: string;
  value: string;
}

interface EditValueModalProps {
  open: boolean;
  title: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
  inputType?: "text" | "number" | "date";
  options?: Option[];
  helperText?: ReactNode;
}

export function EditValueModal({
  open,
  title,
  label,
  value,
  onChange,
  onClose,
  onSave,
  inputType = "text",
  options,
  helperText,
}: EditValueModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <label className="mt-4 block text-sm font-medium text-slate-700">{label}</label>

        {options ? (
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={inputType}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        )}

        {helperText && <p className="mt-2 text-xs text-slate-500">{helperText}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="primary"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
