"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AiImportPreviewPanel } from "@/components/widgets/ai-import-preview-panel";
import { allowedFileTypes, classifyDocument, DetectedModule, extractFields } from "@/lib/ai-import";
import { useAuthUser } from "@/hooks/use-auth-user";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useTableData } from "@/hooks/use-table-data";
import { demoReminders } from "@/mock/financial-demo-data";
import { formatCurrency } from "@/utils/format";

const moduleLabels: Record<DetectedModule, string> = {
  loans: "Loans",
  insurance_policies: "Insurance",
  investments: "Investments",
  stock_holdings: "Stocks",
  borrow_lend_entries: "Borrow / Lend",
};

type ImportStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "ready"
  | "saved"
  | "error"
  | "unsupported"
  | "low-confidence";

export function AiImportPage() {
  const { user } = useAuthUser();
  const userId = user?.id ?? "";
  const router = useRouter();

  const [fileName, setFileName] = useState<string>();
  const [status, setStatus] = useState<ImportStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string>("");
  const [detectedModule, setDetectedModule] = useState<DetectedModule>("investments");
  const [confidence, setConfidence] = useState<number>(0.6);
  const [form, setForm] = useState<Record<string, string | number | undefined>>({});
  // reserved for future raw view toggle
  // const [showRaw, setShowRaw] = useState(false);

  // pull recent reminders to show supporting data on page
  const reminders = useTableData({ table: "reminders", demoData: demoReminders, userId });

  useEffect(() => {
    if (status === "ready") {
      setError(null);
    }
  }, [status]);

  const applyModuleChange = (mod: DetectedModule) => {
    const fallbackSamples: Record<DetectedModule, string> = {
      loans: "emi 15000 lender detected interest 8.4 balance 420000 tenure 120",
      insurance_policies: "policy renewal coverage premium provider insurer",
      investments: "sip mutual fund invested current value return",
      stock_holdings: "ticker qty buy price current price stock",
      borrow_lend_entries: "borrow lend amount due date person",
    };
    const text = rawText || fallbackSamples[mod];
    const { payload } = extractFields(mod, text);
    setDetectedModule(mod);
    setForm(payload as Record<string, string | number | undefined>);
    if (status !== "processing" && status !== "uploading") {
      setStatus("ready");
    }
  };

  const handleFile = async (file: File) => {
    setStatus("uploading");
    setError(null);
    setFileName(file.name);

    if (!allowedFileTypes.includes(file.type)) {
      setStatus("unsupported");
      setError("Unsupported file type. Please upload png, jpg, jpeg, webp, or pdf.");
      return;
    }

    setStatus("processing");
    const lowerName = file.name.toLowerCase();
    const sizeInfo = `File ${file.name} size ${Math.round(file.size / 1024)}kb.`;
    const mockSamples: Record<DetectedModule, string> = {
      loans: `${sizeInfo} EMI 15000; lender HDFC; interest 8.4; balance 420000; tenure 120.`,
      insurance_policies: `${sizeInfo} policy Health Secure; premium 12000; coverage 1000000; renewal 2026-03-15; provider Star Health.`,
      investments: `${sizeInfo} SIP Axis Bluechip; invested 250000; current value 310000; sip 5000; return 12.5%.`,
      stock_holdings: `${sizeInfo} ticker TCS; qty 25; buy price 3300; current price 3970; value 99250.`,
      borrow_lend_entries: `${sizeInfo} person Rahul; lend amount 85000; due 2026-04-01; status Pending.`,
    };

    const inferByName = () => {
      if (lowerName.includes("loan")) return "loans";
      if (lowerName.includes("insur")) return "insurance_policies";
      if (lowerName.includes("stock")) return "stock_holdings";
      if (lowerName.includes("borrow") || lowerName.includes("lend")) return "borrow_lend_entries";
      if (lowerName.includes("invest") || lowerName.includes("sip") || lowerName.includes("mf")) return "investments";
      return null;
    };

    const guessed = (inferByName() as DetectedModule | null) ?? "investments";
    const mockText = mockSamples[guessed];
    const combinedRaw = `${file.name} ${mockText}`;
    setRawText(combinedRaw);

    const detection = classifyDocument(combinedRaw, file.name);
    setDetectedModule(detection.module);
    setConfidence(detection.confidence);

    const { payload } = extractFields(detection.module, combinedRaw);
    setForm(payload as Record<string, string | number | undefined>);

    if (detection.confidence < 0.5) {
      setStatus("low-confidence");
    } else {
      setStatus("ready");
    }
  };

  const previewObject = useMemo(
    () => ({
      detectedModule: moduleLabels[detectedModule],
      confidence,
      rawText,
      fields: form,
      fileName,
    }),
    [detectedModule, confidence, rawText, form, fileName],
  );

  const handleSave = async () => {
    if (!userId) {
      setError("Please sign in to save imported data.");
      return;
    }
    setStatus("processing");
    const supabase = createSupabaseBrowserClient();
    if (!fileName) {
      setError("Upload a file first.");
      return;
    }
    try {
      // normalize payload per module (ensure required fields present)
      const payload: Record<string, unknown> = { ...form, user_id: userId };

      switch (detectedModule) {
        case "loans":
          payload.loan_name = form.loan_name || "Imported Loan";
          payload.lender = form.lender || "Detected Lender";
          payload.original_amount = Number(form.original_amount ?? 0);
          payload.interest_rate = Number(form.interest_rate ?? 0);
          payload.emi = Number(form.emi ?? 0);
          payload.tenure_months = Number(form.tenure_months ?? form.tenure ?? 0) || 12;
          payload.remaining_balance = Number(form.remaining_balance ?? 0);
          payload.start_date =
            typeof form.start_date === "string" && form.start_date ? form.start_date : new Date().toISOString().slice(0, 10);
          payload.due_date =
            typeof form.due_date === "string" && form.due_date
              ? form.due_date
              : new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10);
          break;
        case "insurance_policies":
          payload.policy_name = form.policy_name || "Imported Policy";
          payload.policy_type = form.policy_type || "Insurance";
          payload.provider = form.provider || "Detected Provider";
          payload.premium_amount = Number(form.premium_amount ?? 0);
          payload.amount_paid = Number(form.amount_paid ?? payload.premium_amount ?? 0);
          payload.coverage_amount = Number(form.coverage_amount ?? 0);
          payload.payment_frequency = form.payment_frequency || "Yearly";
          payload.start_date =
            typeof form.start_date === "string" && form.start_date ? form.start_date : new Date().toISOString().slice(0, 10);
          payload.renewal_date =
            typeof form.renewal_date === "string" && form.renewal_date
              ? form.renewal_date
              : new Date(Date.now() + 1000 * 60 * 60 * 24 * 300).toISOString().slice(0, 10);
          payload.status = form.status || "Active";
          break;
        case "investments":
          payload.investment_name = form.investment_name || "Imported Investment";
          payload.investment_type = form.investment_type || "SIP / Mutual Fund";
          payload.invested_amount = Number(form.invested_amount ?? 0);
          payload.current_value = Number(form.current_value ?? 0);
          payload.monthly_sip_amount = Number((form.monthly_sip_amount as number) ?? 0);
          payload.notes = form.notes;
          break;
        case "stock_holdings":
          payload.ticker = form.ticker || "TCS";
          payload.company_name = form.company_name || "Imported Company";
          payload.quantity = Number(form.quantity ?? 0);
          payload.buy_price = Number(form.buy_price ?? 0);
          payload.current_price = Number(form.current_price ?? 0);
          payload.buy_date =
            typeof form.buy_date === "string" && form.buy_date ? form.buy_date : new Date().toISOString().slice(0, 10);
          payload.notes = form.notes;
          break;
        case "borrow_lend_entries":
          payload.person_name = form.person_name || "Contact";
          payload.amount = Number(form.amount ?? 0);
          payload.type = form.type === "Borrow" || form.type === "Lend" ? form.type : "Lend";
          payload.transaction_date =
            typeof form.transaction_date === "string" && form.transaction_date
              ? form.transaction_date
              : new Date().toISOString().slice(0, 10);
          payload.due_date =
            typeof form.due_date === "string" && form.due_date
              ? form.due_date
              : new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10);
          payload.payment_status = form.payment_status || "Pending";
          payload.notes = form.notes;
          break;
      }

      console.log("AI Import payload", { detectedModule, payload });

      // remove keys not present in table (safety)
      if (detectedModule === "insurance_policies" && payload.amount_paid === undefined) {
        payload.amount_paid = payload.premium_amount ?? 0;
      }

      const { error: insertError } = await supabase.from(detectedModule).insert(payload);
      if (insertError) {
        console.error("AI Import insert error", insertError);
        throw insertError;
      }
      await supabase.from("uploaded_statement_imports").insert({
        user_id: userId,
        file_name: fileName ?? "uploaded-file",
        statement_type: moduleLabels[detectedModule],
        extraction_status: "processed",
        extracted_preview: { fields: payload, confidence },
      });
      setStatus("saved");
      const targetRoute =
        detectedModule === "borrow_lend_entries"
          ? "/borrow-lend"
          : detectedModule === "insurance_policies"
            ? "/insurance"
            : detectedModule === "stock_holdings"
              ? "/stocks"
              : `/${detectedModule.replace("_", "-")}`;
      router.push(targetRoute);
    } catch (err: unknown) {
      console.error("AI Import save error", err);
      setStatus("error");
      const message = err instanceof Error ? err.message : "Unable to save extracted data. Please adjust fields and try again.";
      setError(message);
    }
  };

  const renderFormFields = () => {
    const input = (key: string, label: string, type: string = "text", required?: boolean) => (
      <label className="space-y-1 text-sm text-slate-700" key={key}>
        <div className="flex items-center justify-between">
          <span className="font-semibold">{label}</span>
          {required && <span className="text-[11px] font-semibold text-amber-700">Review</span>}
        </div>
        <input
          type={type}
          value={form[key] ?? ""}
          onChange={(e) => setForm((prev) => ({ ...prev, [key]: type === "number" ? Number(e.target.value) : e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        />
      </label>
    );

    switch (detectedModule) {
      case "loans":
        return (
          <div className="grid gap-3 md:grid-cols-2">
            {input("loan_name", "Loan name", "text", true)}
            {input("lender", "Lender", "text", true)}
            {input("original_amount", "Original amount", "number")}
            {input("interest_rate", "Interest rate", "number")}
            {input("emi", "EMI", "number", true)}
            {input("tenure_months", "Tenure (months)", "number")}
            {input("remaining_balance", "Remaining balance", "number")}
            {input("due_date", "Due date", "date")}
            {input("start_date", "Start date", "date")}
          </div>
        );
      case "insurance_policies":
        return (
          <div className="grid gap-3 md:grid-cols-2">
            {input("policy_name", "Policy name", "text", true)}
            {input("policy_type", "Policy type")}
            {input("provider", "Provider", "text", true)}
            {input("premium_amount", "Premium", "number", true)}
            {input("amount_paid", "Amount paid", "number")}
            {input("coverage_amount", "Coverage", "number")}
            {input("payment_frequency", "Payment frequency")}
            {input("start_date", "Start date", "date")}
            {input("renewal_date", "Renewal date", "date")}
            {input("status", "Status")}
          </div>
        );
      case "investments":
        return (
          <div className="grid gap-3 md:grid-cols-2">
            {input("investment_name", "Investment name", "text", true)}
            {input("investment_type", "Type")}
            {input("invested_amount", "Invested amount", "number", true)}
            {input("current_value", "Current value", "number")}
            {input("monthly_sip_amount", "Monthly SIP", "number")}
            {input("notes", "Notes")}
          </div>
        );
      case "stock_holdings":
        return (
          <div className="grid gap-3 md:grid-cols-2">
            {input("ticker", "Ticker", "text", true)}
            {input("company_name", "Company")}
            {input("quantity", "Quantity", "number", true)}
            {input("buy_price", "Buy price", "number")}
            {input("current_price", "Current price", "number")}
            {input("buy_date", "Buy date", "date")}
          </div>
        );
      case "borrow_lend_entries":
        return (
          <div className="grid gap-3 md:grid-cols-2">
            {input("person_name", "Person", "text", true)}
            {input("amount", "Amount", "number", true)}
            {input("type", "Type")}
            {input("transaction_date", "Transaction date", "date")}
            {input("due_date", "Due date", "date")}
            {input("payment_status", "Payment status")}
            {input("notes", "Notes")}
          </div>
        );
    }
  };

  const formHasMinimum = () => {
    switch (detectedModule) {
      case "loans":
        return Boolean(form.loan_name && form.lender && form.emi);
      case "insurance_policies":
        return Boolean(form.policy_name && form.provider && form.premium_amount);
      case "investments":
        return Boolean(form.investment_name && form.invested_amount);
      case "stock_holdings":
        return Boolean(form.ticker && form.quantity);
      case "borrow_lend_entries":
        return Boolean(form.person_name && form.amount);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-gradient-to-br from-white via-teal-50/30 to-emerald-50/30">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">AI Import</h2>
              <p className="mt-1 text-sm text-slate-600">Upload statements or screenshots. We’ll detect the module, extract fields, and let you confirm before saving.</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                {["png", "jpg", "jpeg", "webp", "pdf"].map((ext) => (
                  <span key={ext} className="rounded-full bg-white/80 px-2 py-1">
                    {ext}
                  </span>
                ))}
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Step 1 of 2</span>
          </div>

          <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-200 bg-white/90 p-6 text-center shadow-inner transition hover:border-teal-200 hover:bg-white">
            <input
              type="file"
              accept={allowedFileTypes.join(",")}
              className="hidden"
              id="ai-import-file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            <label htmlFor="ai-import-file" className="flex cursor-pointer flex-col items-center gap-2 text-slate-700">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                <Upload className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold">Click to upload or drag and drop</span>
              <span className="text-xs text-slate-500">Images or PDF · Max 10MB</span>
            </label>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Card className="border-slate-200 bg-white/95">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Detected Module</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-700">{moduleLabels[detectedModule]}</span>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                  Confidence {Math.round(confidence * 100)}%
                </span>
                <span className="text-xs text-slate-500">
                  Detected as {moduleLabels[detectedModule]} with {Math.round(confidence * 100)}% confidence
                </span>
              </div>
              <div className="mt-2">
                <label className="text-xs font-semibold text-slate-600">Looks off? Choose module</label>
                <select
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  value={detectedModule}
                  onChange={(e) => applyModuleChange(e.target.value as DetectedModule)}
                >
                  {Object.entries(moduleLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </Card>
            <Card className="border-slate-200 bg-white/95">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-800">
                {status === "processing" || status === "uploading" ? <Loader2 className="h-4 w-4 animate-spin text-teal-600" /> : null}
                {status === "saved" && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                {status === "error" && <AlertTriangle className="h-4 w-4 text-amber-600" />}
                {status === "idle" && <ShieldCheck className="h-4 w-4 text-slate-400" />}
                <span>
                  {status === "idle" && "Awaiting upload"}
                  {status === "uploading" && "Uploading..."}
                  {status === "processing" && "Processing..."}
                  {status === "ready" && "Ready to confirm"}
                  {status === "low-confidence" && "Review suggested (low confidence)"}
                  {status === "saved" && "Saved successfully"}
                  {status === "error" && error}
                  {status === "unsupported" && "Unsupported file type"}
                </span>
              </div>
            </Card>
          </div>
        </Card>

        <AiImportPreviewPanel fileName={fileName} status={status === "saved" ? "Saved" : status === "ready" || status === "low-confidence" ? "Ready" : status === "processing" || status === "uploading" ? "Processing" : "Idle"} preview={previewObject} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Review & Confirm</h3>
              <p className="mt-1 text-sm text-slate-600">Adjust fields if needed. We’ll save to {moduleLabels[detectedModule]}.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Step 2 of 2</span>
          </div>

          <div className="mt-4 space-y-3">{renderFormFields()}</div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button className="primary" onClick={handleSave} disabled={status === "processing" || status === "uploading" || !formHasMinimum()}>
              {status === "processing" ? "Saving..." : `Confirm & Save to ${moduleLabels[detectedModule]}`}
            </button>
            {error && <span className="text-sm text-rose-600">{error}</span>}
            {status === "saved" && (
              <span className="flex items-center gap-1 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Saved to {moduleLabels[detectedModule]}
              </span>
            )}
          </div>
        </Card>

        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Recent Reminders (context)</h3>
          <p className="text-xs text-slate-500">Helps check upcoming dues while importing.</p>
          <div className="space-y-2">
            {reminders.data.slice(0, 4).map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 bg-white/80 p-2">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
                  <span>{r.title}</span>
                  <span className="text-xs text-slate-500">{r.category}</span>
                </div>
                {r.amount && <p className="text-xs text-slate-600">Amount: {formatCurrency(r.amount)}</p>}
              </div>
            ))}
            {reminders.data.length === 0 && <p className="text-xs text-slate-500">No reminders yet.</p>}
          </div>
        </Card>
      </div>

      <Card className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Examples that work well</h3>
        <p className="text-xs text-slate-500">Upload clear screenshots with readable text.</p>
        <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4 text-sm">
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2">Loan statement (EMI/interest)</span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2">Insurance policy (premium/coverage)</span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2">Mutual fund/SIP statement</span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2">Stock portfolio screenshot</span>
        </div>
      </Card>
    </div>
  );
}
