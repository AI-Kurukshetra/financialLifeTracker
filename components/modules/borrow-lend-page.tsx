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
import { demoBorrowLend } from "@/mock/financial-demo-data";
import type { BorrowLendEntry } from "@/types/financial";
import { formatCurrency, formatDate } from "@/utils/format";

const defaultForm = {
  person_name: "",
  amount: "",
  type: "Lend" as BorrowLendEntry["type"],
  transaction_date: "",
  due_date: "",
  payment_status: "Pending" as BorrowLendEntry["payment_status"],
  notes: "",
};

export function BorrowLendPage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";
  const { data, addRow, updateRow, removeRow } = useTableData<BorrowLendEntry>({
    table: "borrow_lend_entries",
    demoData: demoBorrowLend,
    userId,
  });

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const toReceive = data.filter((item) => item.type === "Lend").reduce((sum, item) => sum + Number(item.amount), 0);
    const toPay = data.filter((item) => item.type === "Borrow").reduce((sum, item) => sum + Number(item.amount), 0);

    const now = new Date();
    const overdue = data.filter((item) => new Date(item.due_date) < now && item.payment_status !== "Paid").length;
    const upcoming = data.filter((item) => new Date(item.due_date) >= now && item.payment_status !== "Paid").length;

    return { toReceive, toPay, overdue, upcoming };
  }, [data]);

  return (
    <div className="space-y-6">
      {loading && <p className="text-sm text-slate-500">Loading...</p>}
      <section className="grid gap-4 md:grid-cols-4">
        <SummaryCard title="Money to Receive" value={formatCurrency(stats.toReceive)} tone="success" />
        <SummaryCard title="Money to Pay" value={formatCurrency(stats.toPay)} tone="danger" />
        <SummaryCard title="Overdue Items" value={String(stats.overdue)} tone="danger" />
        <SummaryCard title="Upcoming Dues" value={String(stats.upcoming)} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500">Borrow / Lend Ledger</h3>
          <div className="mt-4">
            <DataTable
              data={data}
              emptyMessage="No personal transactions yet."
              columns={[
                { key: "person_name", label: "Person" },
                {
                  key: "type",
                  label: "Type",
                  render: (row) => <Badge tone={row.type === "Lend" ? "success" : "warning"}>{row.type}</Badge>,
                },
                { key: "amount", label: "Amount", render: (row) => formatCurrency(row.amount) },
                { key: "due_date", label: "Due Date", render: (row) => formatDate(row.due_date) },
                {
                  key: "payment_status",
                  label: "Status",
                  render: (row) => {
                    const tone = row.payment_status === "Paid" ? "success" : row.payment_status === "Overdue" ? "danger" : "warning";
                    return <Badge tone={tone}>{row.payment_status}</Badge>;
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
                            person_name: row.person_name,
                            amount: String(row.amount),
                            type: row.type,
                            transaction_date: row.transaction_date,
                            due_date: row.due_date,
                            payment_status: row.payment_status,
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
          <h3 className="text-sm font-semibold text-slate-500">Add Entry</h3>
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await addRow({ ...form, amount: Number(form.amount), user_id: userId });
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Failed to save entry.");
              }
              setForm(defaultForm);
            }}
          >
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Person name" value={form.person_name} onChange={(e) => setForm((prev) => ({ ...prev, person_name: e.target.value }))} required />
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.type} onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as BorrowLendEntry["type"] }))}>
              <option>Lend</option>
              <option>Borrow</option>
            </select>
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Amount" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.transaction_date} onChange={(e) => setForm((prev) => ({ ...prev, transaction_date: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.due_date} onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))} required />
            <button disabled={!userId} type="submit" className="primary w-full disabled:opacity-50">Save</button>
          </form>
        </Card>
      </section>

      <EditRecordModal
        open={Boolean(editingId)}
        title="Edit Borrow / Lend Entry"
        fields={[
          { key: "person_name", label: "Person name", required: true },
          { key: "amount", label: "Amount", type: "number", required: true },
          {
            key: "type",
            label: "Type",
            type: "select",
            options: [
              { label: "Borrow", value: "Borrow" },
              { label: "Lend", value: "Lend" },
            ],
          },
          { key: "transaction_date", label: "Transaction date", type: "date", required: true },
          { key: "due_date", label: "Due date", type: "date", required: true },
          {
            key: "payment_status",
            label: "Payment status",
            type: "select",
            options: [
              { label: "Pending", value: "Pending" },
              { label: "Paid", value: "Paid" },
              { label: "Overdue", value: "Overdue" },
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
            person_name: editForm.person_name,
            amount: Number(editForm.amount),
            type: editForm.type as BorrowLendEntry["type"],
            transaction_date: editForm.transaction_date,
            due_date: editForm.due_date,
            payment_status: editForm.payment_status as BorrowLendEntry["payment_status"],
            notes: editForm.notes || undefined,
          });
          setEditingId(null);
          setEditForm({});
        }}
      />
    </div>
  );
}
