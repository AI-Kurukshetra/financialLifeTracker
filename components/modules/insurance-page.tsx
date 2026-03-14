"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EditRecordModal } from "@/components/ui/edit-record-modal";
import { SummaryCard } from "@/components/ui/summary-card";
import { IconButton } from "@/components/ui/icon-button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useTableData } from "@/hooks/use-table-data";
import { demoInsurance } from "@/mock/financial-demo-data";
import type { InsurancePolicy } from "@/types/financial";
import { formatCurrency, formatDate } from "@/utils/format";

const defaultForm = {
  policy_name: "",
  policy_type: "",
  provider: "",
  premium_amount: "",
  coverage_amount: "",
  payment_frequency: "Yearly",
  amount_paid: "",
  start_date: "",
  renewal_date: "",
  status: "Active" as InsurancePolicy["status"],
  notes: "",
};

export function InsurancePage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";
  const { data, addRow, updateRow, removeRow } = useTableData<InsurancePolicy>({
    table: "insurance_policies",
    demoData: demoInsurance,
    userId,
  });

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const metrics = useMemo(() => {
    const active = data.filter((policy) => policy.status === "Active");
    const coverage = active.reduce((sum, policy) => sum + Number(policy.coverage_amount), 0);

    const now = new Date();
    const renewals = active.filter((policy) => {
      const diffDays = (new Date(policy.renewal_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 45;
    }).length;

    return { activeCount: active.length, coverage, renewals };
  }, [data]);

  return (
    <div className="space-y-6">
      {loading && <p className="text-sm text-slate-500">Loading...</p>}
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard title="Active Policies" value={String(metrics.activeCount)} />
        <SummaryCard title="Insurance Coverage" value={formatCurrency(metrics.coverage)} />
        <SummaryCard title="Renewals in 45 Days" value={String(metrics.renewals)} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500">Policy Tracker</h3>
          <div className="mt-4">
            <DataTable
              data={data}
              emptyMessage="No policies added yet."
              columns={[
                { key: "policy_name", label: "Policy" },
                { key: "provider", label: "Provider" },
                { key: "coverage_amount", label: "Coverage", render: (row) => formatCurrency(row.coverage_amount) },
                { key: "premium_amount", label: "Premium", render: (row) => formatCurrency(row.premium_amount) },
                { key: "renewal_date", label: "Renewal", render: (row) => formatDate(row.renewal_date) },
                {
                  key: "status",
                  label: "Status",
                  render: (row) => {
                    const tone = row.status === "Active" ? "success" : row.status === "Pending" ? "warning" : "danger";
                    return <Badge tone={tone}>{row.status}</Badge>;
                  },
                },
                {
                  key: "id",
                  label: "Actions",
                  render: (row) => (
                    <div className="flex gap-2">
                      <IconButton
                        aria-label="Edit"
                        onClick={() => {
                          setEditingId(row.id);
                          setEditForm({
                            policy_name: row.policy_name,
                            policy_type: row.policy_type,
                            provider: row.provider,
                            premium_amount: String(row.premium_amount),
                            coverage_amount: String(row.coverage_amount),
                            payment_frequency: row.payment_frequency,
                            amount_paid: String(row.amount_paid),
                            start_date: row.start_date,
                            renewal_date: row.renewal_date,
                            status: row.status,
                            notes: row.notes ?? "",
                          });
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </IconButton>
                      <IconButton aria-label="Delete" variant="danger" onClick={() => removeRow(row.id)}>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-500">Add Policy</h3>
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await addRow({
                  ...form,
                  premium_amount: Number(form.premium_amount),
                  coverage_amount: Number(form.coverage_amount),
                  amount_paid: Number(form.amount_paid),
                  user_id: userId,
                });
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Failed to save policy.");
              }
              setForm(defaultForm);
            }}
          >
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Policy name" value={form.policy_name} onChange={(e) => setForm((prev) => ({ ...prev, policy_name: e.target.value }))} required />
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Policy type" value={form.policy_type} onChange={(e) => setForm((prev) => ({ ...prev, policy_type: e.target.value }))} required />
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Provider" value={form.provider} onChange={(e) => setForm((prev) => ({ ...prev, provider: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Premium amount" value={form.premium_amount} onChange={(e) => setForm((prev) => ({ ...prev, premium_amount: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Coverage" value={form.coverage_amount} onChange={(e) => setForm((prev) => ({ ...prev, coverage_amount: e.target.value }))} required />
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Payment frequency (Monthly/Yearly)" value={form.payment_frequency} onChange={(e) => setForm((prev) => ({ ...prev, payment_frequency: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Amount paid" value={form.amount_paid} onChange={(e) => setForm((prev) => ({ ...prev, amount_paid: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.start_date} onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.renewal_date} onChange={(e) => setForm((prev) => ({ ...prev, renewal_date: e.target.value }))} required />
            <button disabled={!userId} type="submit" className="primary w-full disabled:opacity-50">Save</button>
          </form>
        </Card>
      </section>

      <EditRecordModal
        open={Boolean(editingId)}
        title="Edit Insurance Policy"
        fields={[
          { key: "policy_name", label: "Policy name", required: true },
          { key: "policy_type", label: "Policy type", required: true },
          { key: "provider", label: "Provider", required: true },
          { key: "premium_amount", label: "Premium amount", type: "number", required: true },
          { key: "coverage_amount", label: "Coverage amount", type: "number", required: true },
          { key: "payment_frequency", label: "Payment frequency", required: true },
          { key: "amount_paid", label: "Amount paid", type: "number", required: true },
          { key: "start_date", label: "Start date", type: "date", required: true },
          { key: "renewal_date", label: "Renewal date", type: "date", required: true },
          {
            key: "status",
            label: "Status",
            type: "select",
            options: [
              { label: "Active", value: "Active" },
              { label: "Lapsed", value: "Lapsed" },
              { label: "Pending", value: "Pending" },
            ],
          },
          { key: "notes", label: "Notes", type: "textarea" },
        ]}
        values={editForm}
        onChange={(key, value) => setEditForm((prev) => ({ ...prev, [key]: value }))}
        onClose={() => {
          setEditingId(null);
          setEditForm({});
        }}
        onSave={async () => {
          if (!editingId) return;
          await updateRow(editingId, {
            policy_name: editForm.policy_name,
            policy_type: editForm.policy_type,
            provider: editForm.provider,
            premium_amount: Number(editForm.premium_amount),
            coverage_amount: Number(editForm.coverage_amount),
            payment_frequency: editForm.payment_frequency,
            amount_paid: Number(editForm.amount_paid),
            start_date: editForm.start_date,
            renewal_date: editForm.renewal_date,
            status: editForm.status as InsurancePolicy["status"],
            notes: editForm.notes || undefined,
          });
          setEditingId(null);
          setEditForm({});
        }}
      />
    </div>
  );
}
