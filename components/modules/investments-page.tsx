"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EditRecordModal } from "@/components/ui/edit-record-modal";
import { SummaryCard } from "@/components/ui/summary-card";
import { IconButton } from "@/components/ui/icon-button";
import { Pencil, Trash2 } from "lucide-react";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useTableData } from "@/hooks/use-table-data";
import { demoInvestments } from "@/mock/financial-demo-data";
import type { Investment } from "@/types/financial";
import { formatCurrency, formatPercent } from "@/utils/format";

const defaultForm = {
  investment_name: "",
  investment_type: "SIP / Mutual Fund" as Investment["investment_type"],
  invested_amount: "",
  current_value: "",
  monthly_sip_amount: "",
  notes: "",
};

export function InvestmentsPage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";

  const { data, addRow, updateRow, removeRow, isDemoMode } = useTableData<Investment>({
    table: "investments",
    demoData: demoInvestments,
    userId,
  });

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const totalInvested = data.reduce((sum, item) => sum + Number(item.invested_amount), 0);
  const totalCurrent = data.reduce((sum, item) => sum + Number(item.current_value), 0);
  const totalProfit = totalCurrent - totalInvested;
  const returnPct = totalInvested ? (totalProfit / totalInvested) * 100 : 0;

  return (
    <div className="space-y-6">
      {loading && <p className="text-sm text-slate-500">Loading...</p>}
      {isDemoMode && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700">Running in demo mode. Configure Supabase to persist changes.</p>}

      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard title="Total Invested" value={formatCurrency(totalInvested)} />
        <SummaryCard title="Current Value" value={formatCurrency(totalCurrent)} />
        <SummaryCard title="Overall Return" value={formatPercent(returnPct)} tone={returnPct >= 0 ? "success" : "danger"} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500">Investments</h3>
          <div className="mt-4">
            <DataTable
              data={data}
              emptyMessage="No investments added yet."
              columns={[
                { key: "investment_name", label: "Name" },
                { key: "investment_type", label: "Type" },
                { key: "invested_amount", label: "Invested", render: (row) => formatCurrency(row.invested_amount) },
                { key: "current_value", label: "Current", render: (row) => formatCurrency(row.current_value) },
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
                            investment_name: row.investment_name,
                            investment_type: row.investment_type,
                            invested_amount: String(row.invested_amount),
                            current_value: String(row.current_value),
                            monthly_sip_amount: row.monthly_sip_amount ? String(row.monthly_sip_amount) : "",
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
          <h3 className="text-sm font-semibold text-slate-500">Add Investment</h3>
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await addRow({
                  ...form,
                  invested_amount: Number(form.invested_amount),
                  current_value: Number(form.current_value),
                  user_id: userId,
                  monthly_sip_amount: form.monthly_sip_amount ? Number(form.monthly_sip_amount) : undefined,
                });
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Failed to save investment.");
              }
              setForm(defaultForm);
            }}
          >
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Investment name" value={form.investment_name} onChange={(e) => setForm((prev) => ({ ...prev, investment_name: e.target.value }))} required />
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.investment_type} onChange={(e) => setForm((prev) => ({ ...prev, investment_type: e.target.value as Investment["investment_type"] }))}>
              {[
                "Stocks",
                "SIP / Mutual Fund",
                "NPS",
                "EPF",
                "PPF",
                "Fixed Deposit",
                "ULIP",
              ].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Invested amount" value={form.invested_amount} onChange={(e) => setForm((prev) => ({ ...prev, invested_amount: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Current value" value={form.current_value} onChange={(e) => setForm((prev) => ({ ...prev, current_value: e.target.value }))} required />
            <button disabled={!userId} type="submit" className="primary w-full disabled:opacity-50">Save</button>
          </form>
        </Card>
      </section>

      <EditRecordModal
        open={Boolean(editingId)}
        title="Edit Investment"
        fields={[
          { key: "investment_name", label: "Investment name", required: true },
          {
            key: "investment_type",
            label: "Investment type",
            type: "select",
            options: [
              { label: "Stocks", value: "Stocks" },
              { label: "SIP / Mutual Fund", value: "SIP / Mutual Fund" },
              { label: "NPS", value: "NPS" },
              { label: "EPF", value: "EPF" },
              { label: "PPF", value: "PPF" },
              { label: "Fixed Deposit", value: "Fixed Deposit" },
              { label: "ULIP", value: "ULIP" },
            ],
          },
          { key: "invested_amount", label: "Invested amount", type: "number", required: true },
          { key: "current_value", label: "Current value", type: "number", required: true },
          { key: "monthly_sip_amount", label: "Monthly SIP", type: "number" },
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
            investment_name: editForm.investment_name,
            investment_type: editForm.investment_type as Investment["investment_type"],
            invested_amount: Number(editForm.invested_amount),
            current_value: Number(editForm.current_value),
            monthly_sip_amount: editForm.monthly_sip_amount ? Number(editForm.monthly_sip_amount) : undefined,
            notes: editForm.notes || undefined,
          });
          setEditingId(null);
          setEditForm({});
        }}
      />
    </div>
  );
}
