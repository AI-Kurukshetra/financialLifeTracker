"use client";

import type { ReactNode } from "react";

export interface EditField {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select";
  options?: Array<{ label: string; value: string }>;
  required?: boolean;
  placeholder?: string;
}

interface EditRecordModalProps {
  open: boolean;
  title: string;
  fields: EditField[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClose: () => void;
  onSave: () => void;
  helperText?: ReactNode;
}

export function EditRecordModal({
  open,
  title,
  fields,
  values,
  onChange,
  onClose,
  onSave,
  helperText,
}: EditRecordModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {fields.map((field) => {
            const type = field.type ?? "text";
            const value = values[field.key] ?? "";

            return (
              <label key={field.key} className="block text-sm font-medium text-slate-700">
                {field.label}
                {type === "select" ? (
                  <select
                    value={value}
                    onChange={(event) => onChange(field.key, event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    required={field.required}
                  >
                    {(field.options ?? []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : type === "textarea" ? (
                  <textarea
                    value={value}
                    onChange={(event) => onChange(field.key, event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    placeholder={field.placeholder}
                    required={field.required}
                    rows={3}
                  />
                ) : (
                  <input
                    type={type}
                    value={value}
                    onChange={(event) => onChange(field.key, event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    placeholder={field.placeholder}
                    required={field.required}
                  />
                )}
              </label>
            );
          })}
        </div>

        {helperText && <p className="mt-2 text-xs text-slate-500">{helperText}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
            Cancel
          </button>
          <button onClick={onSave} className="primary">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
