"use client";

import { useMemo } from "react";
import { CalendarClock, Sparkles, TrendingUp, Wallet } from "lucide-react";
import { AllocationPieChart } from "@/components/charts/allocation-pie-chart";
import { FinancialPositionComparison } from "@/components/charts/financial-position-comparison";
import { MonthlyObligationsChart } from "@/components/charts/monthly-obligations-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SummaryCard } from "@/components/ui/summary-card";
import { Skeleton } from "@/components/ui/skeleton";
import { AiImportPreviewPanel } from "@/components/widgets/ai-import-preview-panel";
import { FinancialHealthWidget } from "@/components/widgets/financial-health-widget";
import { ReminderList } from "@/components/widgets/reminder-list";
import { generateAutoReminders } from "@/utils/auto-reminders";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useTableData } from "@/hooks/use-table-data";
import { calculateStockCost, calculateStockValue, computeDashboardTotals, getFinancialHealthScore } from "@/lib/calculations";
import {
  demoAssets,
  demoBorrowLend,
  demoInsurance,
  demoInvestments,
  demoLoans,
  demoReminders,
  demoStocks,
} from "@/mock/financial-demo-data";
import { formatCurrency, formatDate } from "@/utils/format";

export function DashboardPage() {
  const { user, loading } = useAuthUser();
  const userId = user?.id ?? "";

  const assets = useTableData({ table: "assets", demoData: demoAssets, userId });
  const investments = useTableData({ table: "investments", demoData: demoInvestments, userId });
  const stocks = useTableData({ table: "stock_holdings", demoData: demoStocks, userId });
  const loans = useTableData({ table: "loans", demoData: demoLoans, userId });
  const borrowLend = useTableData({ table: "borrow_lend_entries", demoData: demoBorrowLend, userId });
  const insurance = useTableData({ table: "insurance_policies", demoData: demoInsurance, userId });
  const reminders = useTableData({ table: "reminders", demoData: demoReminders, userId });
  const autoReminders = generateAutoReminders({
    userId,
    loans: loans.data,
    insurance: insurance.data,
    investments: investments.data,
    borrowLend: borrowLend.data,
    existingManual: reminders.data.map((r) => ({ ...r, is_manual: true })),
  });

  const loadingAny =
    assets.loading ||
    investments.loading ||
    stocks.loading ||
    loans.loading ||
    borrowLend.loading ||
    insurance.loading ||
    reminders.loading;

  const totals = useMemo(
    () =>
      computeDashboardTotals({
        assets: assets.data,
        investments: investments.data,
        stocks: stocks.data,
        loans: loans.data,
        borrowLend: borrowLend.data,
        insurance: insurance.data,
        reminders: reminders.data,
      }),
    [assets.data, borrowLend.data, insurance.data, investments.data, loans.data, reminders.data, stocks.data],
  );

  const stockCurrent = stocks.data.reduce((sum, stock) => sum + calculateStockValue(stock), 0);
  const stockInvested = stocks.data.reduce((sum, stock) => sum + calculateStockCost(stock), 0);
  const mfSipCurrent = investments.data
    .filter((inv) => inv.investment_type === "SIP / Mutual Fund")
    .reduce((sum, inv) => sum + Number(inv.current_value), 0);
  const epfCurrent = investments.data.filter((inv) => inv.investment_type === "EPF").reduce((sum, inv) => sum + Number(inv.current_value), 0);
  const ppfCurrent = investments.data.filter((inv) => inv.investment_type === "PPF").reduce((sum, inv) => sum + Number(inv.current_value), 0);
  const fdCurrent = investments.data.filter((inv) => inv.investment_type === "Fixed Deposit").reduce((sum, inv) => sum + Number(inv.current_value), 0);
  const npsCurrent = investments.data.filter((inv) => inv.investment_type === "NPS").reduce((sum, inv) => sum + Number(inv.current_value), 0);

  const allocationData = [
    { name: "Stocks", value: stockCurrent, color: "#0f766e" }, // teal
    { name: "Mutual Funds / SIP", value: mfSipCurrent, color: "#0ea5e9" }, // cyan
    { name: "EPF", value: epfCurrent, color: "#10b981" }, // emerald
    { name: "PPF", value: ppfCurrent, color: "#2563eb" }, // blue
    { name: "Fixed Deposits", value: fdCurrent, color: "#f97316" }, // coral for conservative
    { name: "NPS", value: npsCurrent, color: "#94a3b8" }, // slate
  ];

  const allocationTotal = allocationData.reduce((sum, item) => sum + item.value, 0);
  const investmentCurrent = totals.investmentValue;
  const investmentInvested = investments.data.reduce((sum, inv) => sum + Number(inv.invested_amount), 0) + stockInvested;
  const investmentReturn = investmentCurrent - investmentInvested;

  const monthlySip = investments.data.reduce((sum, inv) => sum + Number(inv.monthly_sip_amount ?? 0), 0);

  const health = getFinancialHealthScore(
    totals.investmentValue,
    totals.totalInsuranceCoverage,
    totals.totalLoans,
    totals.moneyToReceive,
    totals.moneyToPay,
  );

  const healthFactors = [
    { name: "Investments", value: Math.min(100, (investmentCurrent / 1500000) * 100) },
    { name: "Debt Ratio", value: Math.max(0, 100 - (totals.totalLoans / Math.max(totals.assetsValue, 1)) * 100) },
    { name: "Insurance Coverage", value: Math.min(100, (totals.totalInsuranceCoverage / 5000000) * 100) },
    { name: "Savings Discipline", value: Math.min(100, (monthlySip / 50000) * 100) },
  ];

  const leverageData = [
    { name: "Assets", value: totals.assetsValue, color: "#0ea5e9" },
    { name: "Loans", value: totals.totalLoans, color: "#f97316" },
    { name: "Net Worth", value: totals.netWorth, color: totals.netWorth >= 0 ? "#0f766e" : "#f43f5e" },
  ];

  const now = new Date();
  const reminderCategoryStats = useMemo(() => {
    const active = autoReminders.filter((reminder) => !reminder.is_completed);
    const withDays = active.map((reminder) => {
      const dayDiff = Math.ceil((new Date(reminder.due_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return { ...reminder, dayDiff };
    });

    const dueSoon = withDays.filter((item) => item.dayDiff >= 0 && item.dayDiff <= 30);
    const overdueCount = withDays.filter((item) => item.dayDiff < 0).length;

    const summarizeCategory = (category: "EMI" | "SIP" | "Insurance" | "Borrow/Lend") => {
      const items = dueSoon.filter((item) => item.category === category);
      const next = items[0];
      return {
        category,
        count: items.length,
        nextDate: next?.due_date,
      };
    };

    return {
      dueSoonCount: dueSoon.length,
      overdueCount,
      rows: [
        summarizeCategory("EMI"),
        summarizeCategory("SIP"),
        summarizeCategory("Insurance"),
        summarizeCategory("Borrow/Lend"),
      ],
    };
  }, [autoReminders, now]);

  const obligationsData = [
    { name: "Loan EMI", value: loans.data.reduce((sum, loan) => sum + Number(loan.emi), 0), color: "#0f766e" },
    { name: "SIP", value: monthlySip, color: "#2563eb" },
    {
      name: "Insurance",
      value: insurance.data.reduce((sum, policy) => sum + Number(policy.premium_amount), 0),
      color: "#10b981",
    },
    {
      name: "Upcoming 30d Dues",
      value: reminders.data.reduce((sum, reminder) => {
        if (reminder.is_completed || !reminder.amount) return sum;
        const dayDiff = (new Date(reminder.due_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return dayDiff >= 0 && dayDiff <= 30 ? sum + Number(reminder.amount) : sum;
      }, 0),
      color: "#f97316",
    },
  ];

  if (loadingAny) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-6 overflow-hidden rounded-3xl">
      <div className="pointer-events-none absolute -left-24 -top-20 h-56 w-56 rounded-full bg-teal-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-52 w-52 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-44 w-44 rounded-full bg-emerald-200/25 blur-3xl" />

      <section className="relative z-10 grid grid-cols-12 gap-4">
        <SummaryCard className="col-span-12 bg-gradient-to-br from-teal-50 to-white sm:col-span-6 xl:col-span-3" title="Total Assets" value={formatCurrency(totals.assetsValue)} icon={<Wallet className="h-4 w-4" />} hint="All owned value" />
        <SummaryCard className="col-span-12 bg-gradient-to-br from-emerald-50 to-white sm:col-span-6 xl:col-span-3" title="Total Investments" value={formatCurrency(totals.investmentValue)} icon={<TrendingUp className="h-4 w-4" />} hint="Across all products" tone="success" />
        <SummaryCard className="col-span-12 bg-gradient-to-br from-rose-50 to-white sm:col-span-6 xl:col-span-3" title="Total Loans" value={formatCurrency(totals.totalLoans)} hint="Outstanding liability" tone="danger" />
        <SummaryCard className="col-span-12 bg-gradient-to-br from-teal-50 via-emerald-50 to-white sm:col-span-6 xl:col-span-3" title="Net Worth" value={formatCurrency(totals.netWorth)} icon={<Sparkles className="h-4 w-4" />} tone={totals.netWorth >= 0 ? "success" : "danger"} hint="Most important metric" featured />
      </section>

      <section className="relative z-10 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-gradient-to-br from-white via-teal-50/30 to-sky-50/35">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Investment Allocation</h3>
              <p className="mt-1 text-sm text-slate-500">Stocks, SIP, EPF, PPF, FD, and NPS mix.</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Current Value</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(investmentCurrent)}</p>
              <p className={`text-xs font-semibold ${investmentReturn >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                Return: {formatCurrency(investmentReturn)}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <AllocationPieChart data={allocationData.filter((item) => item.value > 0)} />
            </div>
            <div className="space-y-2 lg:col-span-2">
              {allocationData.map((item) => {
                const percent = allocationTotal > 0 ? (item.value / allocationTotal) * 100 : 0;
                return (
                  <div key={item.name} className="rounded-xl border border-slate-200 p-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-slate-700">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </span>
                      <span className="text-slate-500">{percent.toFixed(1)}%</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{formatCurrency(item.value)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <FinancialHealthWidget score={health.score} label={health.label} factors={healthFactors} />
      </section>

      <section className="relative z-10 grid gap-4 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-white via-teal-50/30 to-sky-50/30">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Monthly Obligations</h3>
              <p className="mt-1 text-sm text-slate-500">Recurring outflows to watch this month.</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Total monthly</p>
              <p className="text-lg font-bold text-slate-900">{formatCurrency(obligationsData.reduce((s, d) => s + d.value, 0))}</p>
            </div>
          </div>
          <div className="mt-3">
            <MonthlyObligationsChart data={obligationsData} />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-white via-rose-50/20 to-amber-50/30">
          <h3 className="text-base font-semibold text-slate-900">Loan vs Assets Comparison</h3>
          <p className="mt-1 text-sm text-slate-500">Quick view of financial leverage.</p>
          <div className="mt-3">
            <FinancialPositionComparison data={leverageData} />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-white via-sky-50/25 to-emerald-50/30">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <CalendarClock className="h-4 w-4 text-sky-600" />
                Due Soon Snapshot
              </h3>
              <p className="mt-1 text-sm text-slate-500">Upcoming reminders over next 30 days.</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Due soon</p>
              <p className="text-lg font-bold text-slate-900">{reminderCategoryStats.dueSoonCount}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Badge tone={reminderCategoryStats.overdueCount > 0 ? "danger" : "success"}>
              {reminderCategoryStats.overdueCount > 0
                ? `${reminderCategoryStats.overdueCount} overdue`
                : "No overdue items"}
            </Badge>
          </div>

          <div className="mt-3 space-y-2">
            {reminderCategoryStats.rows.map((row) => (
              <div key={row.category} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-3 py-2">
                <p className="text-sm font-semibold text-slate-700">{row.category}</p>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">{row.count}</p>
                  <p className="text-xs text-slate-500">{row.nextDate ? `Next: ${formatDate(row.nextDate)}` : "No due date"}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="relative z-10 grid gap-4 lg:grid-cols-2">
        <ReminderList reminders={autoReminders} />
        <AiImportPreviewPanel
          status="Extraction Ready"
          preview={{
            confidence: 0.93,
            extracted_records: 4,
            suggested_modules: ["Investments", "Reminders"],
            summary: "Mutual fund statement · 4 records detected",
          }}
        />
      </section>
    </div>
  );
}
