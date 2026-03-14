import type { BorrowLendEntry, InsurancePolicy, Investment, Loan, Reminder } from "@/types/financial";

const keyForReminder = (r: Pick<Reminder, "source_module" | "source_record_id" | "due_date">) =>
  `${r.source_module ?? "manual"}:${r.source_record_id ?? r.due_date}:${r.due_date}`;

const nextSipDueDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getDate() > 15 ? today.getMonth() + 1 : today.getMonth();
  const dt = new Date(year, month, 15);
  return dt.toISOString().slice(0, 10);
};

export function generateAutoReminders(params: {
  userId: string;
  loans: Loan[];
  insurance: InsurancePolicy[];
  investments: Investment[];
  borrowLend: BorrowLendEntry[];
  existingManual?: Reminder[];
}): Reminder[] {
  const { userId, loans, insurance, investments, borrowLend, existingManual = [] } = params;

  const auto: Reminder[] = [
    ...loans.map((loan) => ({
      id: `auto-loan-${loan.id}-${loan.due_date}`,
      user_id: userId,
      title: `${loan.loan_name} EMI`,
      category: "EMI" as const,
      due_date: loan.due_date,
      amount: loan.emi,
      is_completed: false,
      source_module: "loans" as const,
      source_record_id: loan.id,
      is_manual: false,
    })),
    ...insurance.map((policy) => ({
      id: `auto-ins-${policy.id}-${policy.renewal_date}`,
      user_id: userId,
      title: `${policy.policy_name} renewal`,
      category: "Insurance" as const,
      due_date: policy.renewal_date,
      amount: policy.premium_amount,
      is_completed: false,
      source_module: "insurance_policies" as const,
      source_record_id: policy.id,
      is_manual: false,
    })),
    ...investments
      .filter((inv) => Number(inv.monthly_sip_amount ?? 0) > 0)
      .map((inv) => ({
        id: `auto-sip-${inv.id}`,
        user_id: userId,
        title: `${inv.investment_name} SIP`,
        category: "SIP" as const,
        due_date: nextSipDueDate(),
        amount: Number(inv.monthly_sip_amount ?? 0),
        is_completed: false,
        source_module: "investments" as const,
        source_record_id: inv.id,
        is_manual: false,
      })),
    ...borrowLend.map((entry) => ({
      id: `auto-bl-${entry.id}-${entry.due_date}`,
      user_id: userId,
      title: `${entry.type === "Borrow" ? "Pay" : "Receive"} - ${entry.person_name}`,
      category: "Borrow/Lend" as const,
      due_date: entry.due_date,
      amount: entry.amount,
      is_completed: entry.payment_status === "Paid",
      source_module: "borrow_lend_entries" as const,
      source_record_id: entry.id,
      is_manual: false,
    })),
  ];

  const manualKeys = new Set(existingManual.map((r) => keyForReminder(r)));

  const merged = [...existingManual, ...auto.filter((r) => !manualKeys.has(keyForReminder(r)))];

  return merged.sort((a, b) => a.due_date.localeCompare(b.due_date));
}

export { keyForReminder };
