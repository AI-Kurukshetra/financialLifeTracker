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
import { calculateStockCost, calculateStockValue } from "@/lib/calculations";
import { demoStocks } from "@/mock/financial-demo-data";
import type { StockHolding } from "@/types/financial";
import { formatCurrency } from "@/utils/format";

const defaultForm = {
  ticker: "",
  company_name: "",
  quantity: "",
  buy_price: "",
  buy_date: "",
  current_price: "",
  notes: "",
};

export function StocksPage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";
  const { data, addRow, updateRow, removeRow, isDemoMode } = useTableData<StockHolding>({
    table: "stock_holdings",
    demoData: demoStocks,
    userId,
  });

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  if (loading) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }

  const totalValue = data.reduce((sum, stock) => sum + calculateStockValue(stock), 0);
  const totalCost = data.reduce((sum, stock) => sum + calculateStockCost(stock), 0);
  const pnl = totalValue - totalCost;

  return (
    <div className="space-y-6">
      {isDemoMode && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700">Demo price mode enabled. Plug a live stock API into this module later.</p>}

      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard title="Current Portfolio Value" value={formatCurrency(totalValue)} />
        <SummaryCard title="Total Cost" value={formatCurrency(totalCost)} />
        <SummaryCard title="P/L" value={formatCurrency(pnl)} tone={pnl >= 0 ? "success" : "danger"} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500">Stock Holdings</h3>
          <div className="mt-4">
            <DataTable
              data={data}
              emptyMessage="No stocks tracked yet."
              columns={[
                { key: "ticker", label: "Ticker" },
                { key: "company_name", label: "Company" },
                { key: "quantity", label: "Qty" },
                { key: "buy_price", label: "Buy Price", render: (row) => formatCurrency(row.buy_price) },
                { key: "current_price", label: "Current", render: (row) => formatCurrency(row.current_price) },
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
                            ticker: row.ticker,
                            company_name: row.company_name,
                            quantity: String(row.quantity),
                            buy_price: String(row.buy_price),
                            current_price: String(row.current_price),
                            buy_date: row.buy_date,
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
          <h3 className="text-sm font-semibold text-slate-500">Add Stock</h3>
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await addRow({
                  ...form,
                  quantity: Number(form.quantity),
                  buy_price: Number(form.buy_price),
                  current_price: Number(form.current_price),
                  user_id: userId,
                });
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Failed to save stock.");
              }
              setForm(defaultForm);
            }}
          >
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Ticker" value={form.ticker} onChange={(e) => setForm((prev) => ({ ...prev, ticker: e.target.value.toUpperCase() }))} required />
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Company" value={form.company_name} onChange={(e) => setForm((prev) => ({ ...prev, company_name: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Buy Price" value={form.buy_price} onChange={(e) => setForm((prev) => ({ ...prev, buy_price: e.target.value }))} required />
            <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Current Price" value={form.current_price} onChange={(e) => setForm((prev) => ({ ...prev, current_price: e.target.value }))} required />
            <input type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" value={form.buy_date} onChange={(e) => setForm((prev) => ({ ...prev, buy_date: e.target.value }))} required />
            <button disabled={!userId} type="submit" className="primary w-full disabled:opacity-50">Save</button>
          </form>
        </Card>
      </section>

      <EditRecordModal
        open={Boolean(editingId)}
        title="Edit Stock Holding"
        fields={[
          { key: "ticker", label: "Ticker", required: true },
          { key: "company_name", label: "Company name", required: true },
          { key: "quantity", label: "Quantity", type: "number", required: true },
          { key: "buy_price", label: "Buy price", type: "number", required: true },
          { key: "current_price", label: "Current price", type: "number", required: true },
          { key: "buy_date", label: "Buy date", type: "date", required: true },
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
            ticker: editForm.ticker,
            company_name: editForm.company_name,
            quantity: Number(editForm.quantity),
            buy_price: Number(editForm.buy_price),
            current_price: Number(editForm.current_price),
            buy_date: editForm.buy_date,
            notes: editForm.notes || undefined,
          });
          setEditingId(null);
          setEditForm({});
        }}
      />
    </div>
  );
}
