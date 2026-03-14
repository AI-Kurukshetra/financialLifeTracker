"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EditRecordModal } from "@/components/ui/edit-record-modal";
import { SummaryCard } from "@/components/ui/summary-card";
import { IconButton } from "@/components/ui/icon-button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useTableData } from "@/hooks/use-table-data";
import { demoReminders } from "@/mock/financial-demo-data";
import { demoLoans, demoInvestments, demoBorrowLend, demoInsurance } from "@/mock/financial-demo-data";
import type { Reminder } from "@/types/financial";
import { formatCurrency, formatDate } from "@/utils/format";
import { generateAutoReminders } from "@/utils/auto-reminders";

const defaultForm = {
  title: "",
  category: "SIP" as Reminder["category"],
  due_date: "",
  amount: "",
  is_completed: false,
};

export function RemindersPage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";

  const { data, addRow, removeRow, updateRow } = useTableData<Reminder>({
    table: "reminders",
    demoData: demoReminders,
    userId,
  });
  const loans = useTableData({ table: "loans", demoData: demoLoans, userId });
  const investments = useTableData({ table: "investments", demoData: demoInvestments, userId });
  const borrowLend = useTableData({ table: "borrow_lend_entries", demoData: demoBorrowLend, userId });
  const insurance = useTableData({ table: "insurance_policies", demoData: demoInsurance, userId });

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  if (loading || loans.loading || investments.loading || borrowLend.loading || insurance.loading) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }

  const manualReminders: Reminder[] = data.map((r) => ({ ...r, is_manual: true, source_module: r.source_module ?? "manual" }));
  const merged = generateAutoReminders({
    userId,
    loans: loans.data,
    insurance: insurance.data,
    investments: investments.data,
    borrowLend: borrowLend.data,
    existingManual: manualReminders,
  });

  const pending = merged.filter((item) => !item.is_completed).length;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard title="Total Reminders" value={String(data.length)} />
        <SummaryCard title="Pending" value={String(pending)} tone={pending > 0 ? "danger" : "success"} />
        <SummaryCard title="Completed" value={String(data.length - pending)} tone="success" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500">Reminder Center</h3>
          <div className="mt-4">
            <DataTable
              data={merged}
              emptyMessage="No reminders yet."
              columns={[
                { key: "title", label: "Title" },
                {
                  key: "category",
                  label: "Category",
                  render: (row) => <Badge tone={row.category === "EMI" ? "danger" : row.category === "Borrow/Lend" ? "warning" : "info"}>{row.category}</Badge>,
                },
                { key: "due_date", label: "Due", render: (row) => formatDate(row.due_date) },
                { key: "amount", label: "Amount", render: (row) => (row.amount ? formatCurrency(row.amount) : "-") },
                {
                  key: "is_completed",
                  label: "Status",
                  render: (row) => <Badge tone={row.is_completed ? "success" : "warning"}>{row.is_completed ? "Completed" : "Pending"}</Badge>,
                },
                {
                  key: "source_module",
                  label: "Type",
                  render: (row) => <Badge tone={row.is_manual ? "neutral" : "info"}>{row.is_manual ? "Manual" : "Auto"}</Badge>,
                },
                {
                  key: "id",
                  label: "Actions",
                  render: (row) => (
                    <div className="flex gap-2">
                      {row.is_manual ? (
                        <>
                          <IconButton
                            aria-label="Edit"
                            onClick={() => {
                              setEditingId(row.id);
                              setEditForm({
                                title: row.title,
                                category: row.category,
                                due_date: row.due_date,
                                amount: row.amount ? String(row.amount) : "",
                                status: row.is_completed ? "Completed" : "Pending",
                              });
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </IconButton>
                          <IconButton aria-label="Delete" variant="danger" onClick={() => removeRow(row.id)}>
                            <Trash2 className="h-4 w-4" />
                          </IconButton>
                        </>
                      ) : (
                        <Badge tone="info">Auto</Badge>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-500">Create Reminder</h3>
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await addRow({ ...form, user_id: userId, amount: form.amount ? Number(form.amount) : undefined });
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Failed to save reminder.");
              }
              setForm(defaultForm);
            }}
          >
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Title" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} required />
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as Reminder["category"] }))}>
              <option>SIP</option>
              <option>EMI</option>
              <option>Insurance</option>
              <option>Borrow/Lend</option>
            </select>
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.due_date} onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Amount" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} />
            <button disabled={!userId} type="submit" className="primary w-full disabled:opacity-50">Save</button>
          </form>
        </Card>
      </section>

      <EditRecordModal
        open={Boolean(editingId)}
        title="Edit Reminder"
        fields={[
          { key: "title", label: "Title", required: true },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: [
              { label: "SIP", value: "SIP" },
              { label: "EMI", value: "EMI" },
              { label: "Insurance", value: "Insurance" },
              { label: "Borrow/Lend", value: "Borrow/Lend" },
            ],
          },
          { key: "due_date", label: "Due date", type: "date", required: true },
          { key: "amount", label: "Amount", type: "number" },
          {
            key: "status",
            label: "Status",
            type: "select",
            options: [
              { label: "Pending", value: "Pending" },
              { label: "Completed", value: "Completed" },
            ],
          },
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
            title: editForm.title,
            category: editForm.category as Reminder["category"],
            due_date: editForm.due_date,
            amount: editForm.amount ? Number(editForm.amount) : undefined,
            is_completed: editForm.status === "Completed",
          });
          setEditingId(null);
          setEditForm({});
        }}
      />
    </div>
  );
}
