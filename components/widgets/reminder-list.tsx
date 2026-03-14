import { Card } from "@/components/ui/card";
import type { Reminder } from "@/types/financial";
import { formatCurrency, formatDate } from "@/utils/format";

export function ReminderList({ reminders }: { reminders: Reminder[] }) {
  const now = new Date();

  return (
    <Card className="h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-500">Upcoming Reminders</h3>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
          {reminders.filter((item) => !item.is_completed).length} pending
        </span>
      </div>
      <div className="mt-4 space-y-3">
        {reminders.slice(0, 6).map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-800">{item.title}</p>
              <p className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">{item.category}</p>
            </div>

            {(() => {
              const due = new Date(item.due_date);
              const dayDiff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              const status = dayDiff < 0 ? "Overdue" : dayDiff <= 3 ? "Due Soon" : "Upcoming";
              const statusClass = dayDiff < 0 ? "bg-rose-50 text-rose-700" : dayDiff <= 3 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700";

              return (
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">Due: {formatDate(item.due_date)}</p>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusClass}`}>{status}</span>
                </div>
              );
            })()}

            {item.amount && <p className="mt-2 text-sm font-semibold text-slate-700">{formatCurrency(item.amount)}</p>}
          </div>
        ))}
      </div>
    </Card>
  );
}
