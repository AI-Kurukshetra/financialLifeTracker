"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";

interface PreviewShape {
  detectedModule?: string;
  confidence?: number;
  rawText?: string;
  fields?: Record<string, unknown>;
  fileName?: string;
  summary?: string;
  extracted_records?: number;
  suggested_modules?: string[];
}

interface AiImportPreviewPanelProps {
  fileName?: string;
  status: string;
  preview?: PreviewShape;
}

export function AiImportPreviewPanel({ fileName, status, preview }: AiImportPreviewPanelProps) {
  const [showRaw, setShowRaw] = useState(false);

  const previewEntries = preview?.fields ? Object.entries(preview.fields).slice(0, 6) : [];
  const confidencePct = preview?.confidence ? Math.round(preview.confidence * 100) : null;

  return (
    <Card className="h-full space-y-3 bg-gradient-to-br from-white via-teal-50/40 to-emerald-50/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-500">Extraction Summary</h3>
          <p className="mt-1 truncate text-sm text-slate-700">File: {fileName ?? preview?.fileName ?? "No file"}</p>
          {preview?.detectedModule && (
            <p className="text-xs text-slate-500">
              Detected as <span className="font-semibold text-slate-800">{preview.detectedModule}</span>
              {confidencePct !== null ? ` · Confidence ${confidencePct}%` : ""}
            </p>
          )}
          {preview?.summary && <p className="text-xs text-slate-500">{preview.summary}</p>}
        </div>
        <span className="rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-800">{status}</span>
      </div>

      <div className="rounded-xl border border-dashed border-teal-200 bg-white/85 p-3 shadow-inner">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Key Fields</p>
        {previewEntries.length ? (
          <div className="mt-3 space-y-2 text-sm">
            {previewEntries.map(([key, value]) => (
              <div key={key} className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2">
                <span className="font-medium capitalize text-slate-600">{key.replace(/_/g, " ")}</span>
                <span className="max-w-[180px] break-words text-right text-slate-800">
                  {typeof value === "object" ? JSON.stringify(value) : String(value)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-600">Upload to view extracted fields.</p>
        )}
      </div>

      {preview?.rawText && (
        <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
          <button
            className="flex w-full items-center justify-between text-sm font-semibold text-slate-700"
            onClick={() => setShowRaw((prev) => !prev)}
          >
            View raw extracted text
            {showRaw ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showRaw && (
            <p className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
              {preview.rawText}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
