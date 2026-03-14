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
import { demoLoans } from "@/mock/financial-demo-data";
import type { Loan } from "@/types/financial";
import { formatCurrency } from "@/utils/format";

const defaultForm = {
  loan_name: "",
  lender: "",
  original_amount: "",
  interest_rate: "",
  emi: "",
  tenure_months: "",
  start_date: "",
  remaining_balance: "",
  due_date: "",
  notes: "",
};

export function LoansPage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";
  const { data, addRow, updateRow, removeRow } = useTableData<Loan>({ table: "loans", demoData: demoLoans, userId });
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  if (loading) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }

  const totalBalance = data.reduce((sum, loan) => sum + Number(loan.remaining_balance), 0);
  const totalEmi = data.reduce((sum, loan) => sum + Number(loan.emi), 0);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard title="Active Loans" value={String(data.length)} />
        <SummaryCard title="Remaining Balance" value={formatCurrency(totalBalance)} tone="danger" />
        <SummaryCard title="Monthly EMI" value={formatCurrency(totalEmi)} tone="danger" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500">Loan Book</h3>
          <div className="mt-4">
            <DataTable
              data={data}
              emptyMessage="No loans tracked yet."
              columns={[
                { key: "loan_name", label: "Loan" },
                { key: "lender", label: "Lender" },
                { key: "remaining_balance", label: "Remaining", render: (row) => formatCurrency(row.remaining_balance) },
                { key: "emi", label: "EMI", render: (row) => formatCurrency(row.emi) },
                { key: "interest_rate", label: "Rate", render: (row) => `${row.interest_rate}%` },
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
                            loan_name: row.loan_name,
                            lender: row.lender,
                            original_amount: String(row.original_amount),
                            interest_rate: String(row.interest_rate),
                            emi: String(row.emi),
                            tenure_months: String(row.tenure_months),
                            start_date: row.start_date,
                            remaining_balance: String(row.remaining_balance),
                            due_date: row.due_date,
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
          <h3 className="text-sm font-semibold text-slate-500">Add Loan</h3>
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await addRow({
                  ...form,
                  original_amount: Number(form.original_amount),
                  interest_rate: Number(form.interest_rate),
                  emi: Number(form.emi),
                  tenure_months: Number(form.tenure_months),
                  remaining_balance: Number(form.remaining_balance),
                  user_id: userId,
                });
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Failed to save loan.");
              }
              setForm(defaultForm);
            }}
          >
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Loan name" value={form.loan_name} onChange={(e) => setForm((prev) => ({ ...prev, loan_name: e.target.value }))} required />
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Lender" value={form.lender} onChange={(e) => setForm((prev) => ({ ...prev, lender: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Original amount" value={form.original_amount} onChange={(e) => setForm((prev) => ({ ...prev, original_amount: e.target.value }))} required />
            <input type="number" step="0.01" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Interest rate (%)" value={form.interest_rate} onChange={(e) => setForm((prev) => ({ ...prev, interest_rate: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Remaining balance" value={form.remaining_balance} onChange={(e) => setForm((prev) => ({ ...prev, remaining_balance: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="EMI" value={form.emi} onChange={(e) => setForm((prev) => ({ ...prev, emi: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Tenure (months)" value={form.tenure_months} onChange={(e) => setForm((prev) => ({ ...prev, tenure_months: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.start_date} onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.due_date} onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))} required />
            <button disabled={!userId} type="submit" className="primary w-full disabled:opacity-50">Save</button>
          </form>
        </Card>
      </section>

      <EditRecordModal
        open={Boolean(editingId)}
        title="Edit Loan"
        fields={[
          { key: "loan_name", label: "Loan name", required: true },
          { key: "lender", label: "Lender", required: true },
          { key: "original_amount", label: "Original amount", type: "number", required: true },
          { key: "interest_rate", label: "Interest rate (%)", type: "number", required: true },
          { key: "emi", label: "EMI", type: "number", required: true },
          { key: "tenure_months", label: "Tenure (months)", type: "number", required: true },
          { key: "start_date", label: "Start date", type: "date", required: true },
          { key: "remaining_balance", label: "Remaining balance", type: "number", required: true },
          { key: "due_date", label: "Due date", type: "date", required: true },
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
            loan_name: editForm.loan_name,
            lender: editForm.lender,
            original_amount: Number(editForm.original_amount),
            interest_rate: Number(editForm.interest_rate),
            emi: Number(editForm.emi),
            tenure_months: Number(editForm.tenure_months),
            start_date: editForm.start_date,
            remaining_balance: Number(editForm.remaining_balance),
            due_date: editForm.due_date,
            notes: editForm.notes || undefined,
          });
          setEditingId(null);
          setEditForm({});
        }}
      />
    </div>
  );
}
