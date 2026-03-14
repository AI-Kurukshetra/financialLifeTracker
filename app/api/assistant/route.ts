import { NextRequest, NextResponse } from "next/server";
import { calculateStockCost, calculateStockValue, computeDashboardTotals, getFinancialHealthScore } from "@/lib/calculations";
import {
  AssistantDraft,
  AssistantModule,
  AssistantQueryIntent,
  buildDraft,
  detectCreateModule,
  detectQueryIntent,
  draftSummary,
  isAffirmative,
  isCancel,
  isCreateCommandIntent,
  labelMissingFields,
  moduleLabel,
  reminderCategoryForModule,
} from "@/lib/assistant/intent";
import { detectProductHelpIntent, getProductHelpReply, PRODUCT_HELP_SUGGESTIONS } from "@/lib/assistant/knowledge";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/utils/format";
import { generateAutoReminders } from "@/utils/auto-reminders";

type AssistantResponseKind = "answer" | "confirm_required" | "need_details" | "saved" | "error";

interface AssistantRequestBody {
  message: string;
  confirm?: boolean;
  pendingDraft?: AssistantDraft | null;
}

interface AssistantResponseBody {
  kind: AssistantResponseKind;
  reply: string;
  draft?: AssistantDraft | null;
  suggestions?: string[];
}

function mergeReply(helpReply: string | null, mainReply: string) {
  if (!helpReply) return mainReply;
  return `${helpReply}\n\n${mainReply}`;
}

function addDaysIso(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function toNumber(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function insertPayloadFromDraft(module: AssistantModule, fields: AssistantDraft["fields"], userId: string) {
  if (module === "investments") {
    const investedAmount = toNumber(fields.invested_amount);
    const currentValue = toNumber(fields.current_value, investedAmount);
    return {
      table: "investments",
      payload: {
        user_id: userId,
        investment_name: String(fields.investment_name),
        investment_type: String(fields.investment_type ?? "SIP / Mutual Fund"),
        invested_amount: investedAmount,
        current_value: currentValue,
        monthly_sip_amount: fields.monthly_sip_amount !== undefined ? toNumber(fields.monthly_sip_amount) : null,
        notes: fields.notes ? String(fields.notes) : null,
      },
    };
  }

  if (module === "stock_holdings") {
    const ticker = String(fields.ticker).toUpperCase();
    const buyPrice = toNumber(fields.buy_price);
    return {
      table: "stock_holdings",
      payload: {
        user_id: userId,
        ticker,
        company_name: String(fields.company_name ?? ticker),
        quantity: toNumber(fields.quantity),
        buy_price: buyPrice,
        buy_date: String(fields.buy_date ?? addDaysIso(0)),
        current_price: toNumber(fields.current_price, buyPrice),
        notes: fields.notes ? String(fields.notes) : null,
      },
    };
  }

  if (module === "loans") {
    const remainingBalance = toNumber(fields.remaining_balance);
    return {
      table: "loans",
      payload: {
        user_id: userId,
        loan_name: String(fields.loan_name),
        lender: String(fields.lender),
        original_amount: toNumber(fields.original_amount, remainingBalance),
        interest_rate: toNumber(fields.interest_rate, 0),
        emi: toNumber(fields.emi),
        tenure_months: toNumber(fields.tenure_months, 12),
        start_date: String(fields.start_date ?? addDaysIso(0)),
        remaining_balance: remainingBalance,
        due_date: String(fields.due_date ?? addDaysIso(30)),
        notes: fields.notes ? String(fields.notes) : null,
      },
    };
  }

  if (module === "insurance_policies") {
    const premium = toNumber(fields.premium_amount, 0);
    return {
      table: "insurance_policies",
      payload: {
        user_id: userId,
        policy_name: String(fields.policy_name),
        policy_type: String(fields.policy_type ?? "Insurance"),
        provider: String(fields.provider ?? "Unknown Provider"),
        premium_amount: premium,
        coverage_amount: toNumber(fields.coverage_amount),
        payment_frequency: String(fields.payment_frequency ?? "Yearly"),
        amount_paid: toNumber(fields.amount_paid, premium),
        start_date: String(fields.start_date ?? addDaysIso(0)),
        renewal_date: String(fields.renewal_date),
        status: String(fields.status ?? "Active"),
        notes: fields.notes ? String(fields.notes) : null,
      },
    };
  }

  if (module === "borrow_lend_entries") {
    return {
      table: "borrow_lend_entries",
      payload: {
        user_id: userId,
        person_name: String(fields.person_name),
        amount: toNumber(fields.amount),
        type: String(fields.type ?? "Lend"),
        transaction_date: String(fields.transaction_date ?? addDaysIso(0)),
        due_date: String(fields.due_date ?? addDaysIso(30)),
        payment_status: String(fields.payment_status ?? "Pending"),
        notes: fields.notes ? String(fields.notes) : null,
      },
    };
  }

  return {
    table: "reminders",
    payload: {
      user_id: userId,
      title: String(fields.title),
      category: String(fields.category ?? reminderCategoryForModule("reminders")),
      due_date: String(fields.due_date),
      amount: fields.amount !== undefined ? toNumber(fields.amount) : null,
      is_completed: false,
      source_module: "manual",
      is_manual: true,
      reminder_type: "manual",
      status: "Pending",
    },
  };
}

async function loadSnapshot(userId: string) {
  const supabase = await createSupabaseServerClient();
  const [assetsRes, investmentsRes, stocksRes, loansRes, borrowLendRes, insuranceRes, remindersRes] = await Promise.all([
    supabase.from("assets").select("*").eq("user_id", userId),
    supabase.from("investments").select("*").eq("user_id", userId),
    supabase.from("stock_holdings").select("*").eq("user_id", userId),
    supabase.from("loans").select("*").eq("user_id", userId),
    supabase.from("borrow_lend_entries").select("*").eq("user_id", userId),
    supabase.from("insurance_policies").select("*").eq("user_id", userId),
    supabase.from("reminders").select("*").eq("user_id", userId),
  ]);

  const assets = assetsRes.data ?? [];
  const investments = investmentsRes.data ?? [];
  const stocks = stocksRes.data ?? [];
  const loans = loansRes.data ?? [];
  const borrowLend = borrowLendRes.data ?? [];
  const insurance = insuranceRes.data ?? [];
  const reminders = remindersRes.data ?? [];

  const totals = computeDashboardTotals({
    assets,
    investments,
    stocks,
    loans,
    borrowLend,
    insurance,
    reminders,
  });

  const health = getFinancialHealthScore(
    totals.investmentValue,
    totals.totalInsuranceCoverage,
    totals.totalLoans,
    totals.moneyToReceive,
    totals.moneyToPay,
  );

  const stockCurrent = stocks.reduce((sum, stock) => sum + calculateStockValue(stock), 0);
  const stockInvested = stocks.reduce((sum, stock) => sum + calculateStockCost(stock), 0);
  const mergedReminders = generateAutoReminders({
    userId,
    loans,
    insurance,
    investments,
    borrowLend,
    existingManual: reminders.map((reminder) => ({ ...reminder, is_manual: true })),
  });

  return {
    totals,
    health,
    stocks,
    stockCurrent,
    stockInvested,
    loans,
    insurance,
    mergedReminders,
  };
}

function buildQueryReply(intent: AssistantQueryIntent, snapshot: Awaited<ReturnType<typeof loadSnapshot>>) {
  const { totals, health, stocks, stockCurrent, stockInvested, loans, insurance, mergedReminders } = snapshot;
  const now = new Date();

  if (intent === "net_worth") {
    return `Your current net worth is ${formatCurrency(totals.netWorth)}.`;
  }
  if (intent === "total_investments") {
    return `Your total investments are ${formatCurrency(totals.investmentValue)}.`;
  }
  if (intent === "loans_summary") {
    return `You have ${loans.length} active loans with a total remaining balance of ${formatCurrency(totals.totalLoans)}.`;
  }
  if (intent === "insurance_summary") {
    const activePolicies = insurance.filter((policy) => policy.status === "Active").length;
    return `You have ${activePolicies} active insurance policies with total coverage of ${formatCurrency(totals.totalInsuranceCoverage)}.`;
  }
  if (intent === "money_receive_pay") {
    return `You should receive ${formatCurrency(totals.moneyToReceive)} and need to pay ${formatCurrency(totals.moneyToPay)}.`;
  }
  if (intent === "reminders_week") {
    const dueThisWeek = mergedReminders
      .filter((item) => !item.is_completed)
      .filter((item) => {
        const due = new Date(item.due_date);
        const days = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return days >= 0 && days <= 7;
      })
      .slice(0, 5);

    if (!dueThisWeek.length) {
      return "You have no reminders due in the next 7 days.";
    }

    const entries = dueThisWeek.map((item) => `${item.title} (${formatDate(item.due_date)})`).join(", ");
    return `Due this week: ${entries}.`;
  }
  if (intent === "stocks_summary") {
    if (!stocks.length) return "You do not have any stock entries yet.";
    const gain = stockCurrent - stockInvested;
    return `You have ${stocks.length} stock holdings. Current value is ${formatCurrency(stockCurrent)} and gain/loss is ${formatCurrency(gain)}.`;
  }
  if (intent === "financial_health") {
    return `Your financial health score is ${health.score}/100 (${health.label}). Net worth: ${formatCurrency(totals.netWorth)}, loans: ${formatCurrency(totals.totalLoans)}.`;
  }

  return `Summary: Net worth ${formatCurrency(totals.netWorth)}, investments ${formatCurrency(totals.investmentValue)}, loans ${formatCurrency(totals.totalLoans)}, insurance coverage ${formatCurrency(totals.totalInsuranceCoverage)}.`;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json<AssistantResponseBody>(
        {
          kind: "error",
          reply: "Please sign in to use the assistant.",
        },
        { status: 401 },
      );
    }

    const body = (await request.json()) as AssistantRequestBody;
    const message = (body.message ?? "").trim();
    const pendingDraft = body.pendingDraft ?? null;
    const confirm = Boolean(body.confirm);

    if (!message && !confirm) {
      return NextResponse.json<AssistantResponseBody>({
        kind: "error",
        reply: "Please enter a message so I can help.",
      });
    }

    if (pendingDraft) {
      if (isCancel(message)) {
        return NextResponse.json<AssistantResponseBody>({
          kind: "answer",
          draft: null,
          reply: "Okay, I canceled that draft.",
        });
      }

      const helpIntentWithDraft = detectProductHelpIntent(message);
      if (helpIntentWithDraft && !confirm && !isAffirmative(message)) {
        return NextResponse.json<AssistantResponseBody>({
          kind: "answer",
          draft: pendingDraft,
          reply: `${getProductHelpReply(helpIntentWithDraft)}\n\nYour pending ${moduleLabel(pendingDraft.module)} draft is still open.`,
          suggestions: PRODUCT_HELP_SUGGESTIONS,
        });
      }

      const queryIntentWithDraft = detectQueryIntent(message);
      if (queryIntentWithDraft && !confirm && !isAffirmative(message)) {
        const snapshot = await loadSnapshot(user.id);
        const reply = buildQueryReply(queryIntentWithDraft, snapshot);
        return NextResponse.json<AssistantResponseBody>({
          kind: "answer",
          draft: pendingDraft,
          reply: `${reply}\n\nYour pending ${moduleLabel(pendingDraft.module)} draft is still open.`,
        });
      }

      const nextDraft = buildDraft(pendingDraft.module, message, pendingDraft);
      const shouldConfirmNow = confirm || (isAffirmative(message) && nextDraft.missingFields.length === 0);

      if (nextDraft.missingFields.length > 0) {
        return NextResponse.json<AssistantResponseBody>({
          kind: "need_details",
          draft: nextDraft,
          reply: `I still need: ${labelMissingFields(nextDraft.missingFields)}.`,
        });
      }

      if (shouldConfirmNow) {
        const { table, payload } = insertPayloadFromDraft(nextDraft.module, nextDraft.fields, user.id);
        const { error } = await supabase.from(table).insert(payload);
        if (error) {
          return NextResponse.json<AssistantResponseBody>({
            kind: "error",
            draft: nextDraft,
            reply: `I could not save this entry: ${error.message}`,
          });
        }

        return NextResponse.json<AssistantResponseBody>({
          kind: "saved",
          draft: null,
          reply: `Saved successfully to ${moduleLabel(nextDraft.module)}.`,
          suggestions: ["What is my net worth?", "Show upcoming reminders"],
        });
      }

      return NextResponse.json<AssistantResponseBody>({
        kind: "confirm_required",
        draft: nextDraft,
        reply: `I understood this as a ${moduleLabel(nextDraft.module)} entry:\n${draftSummary(nextDraft)}\nConfirm to save?`,
      });
    }

    const helpIntent = detectProductHelpIntent(message);
    const helpReply = helpIntent ? getProductHelpReply(helpIntent) : null;

    const module = detectCreateModule(message);
    const shouldCreate = Boolean(module && isCreateCommandIntent(message));
    if (module && shouldCreate) {
      const draft = buildDraft(module, message);
      if (draft.missingFields.length > 0) {
        return NextResponse.json<AssistantResponseBody>({
          kind: "need_details",
          draft,
          reply: mergeReply(
            helpReply,
            `Sure. I can create a ${moduleLabel(module)} entry. Please provide: ${labelMissingFields(draft.missingFields)}.`,
          ),
          suggestions: PRODUCT_HELP_SUGGESTIONS,
        });
      }

      return NextResponse.json<AssistantResponseBody>({
        kind: "confirm_required",
        draft,
        reply: mergeReply(
          helpReply,
          `I understood this as a ${moduleLabel(module)} entry:\n${draftSummary(draft)}\nConfirm to save?`,
        ),
      });
    }

    const queryIntent = detectQueryIntent(message);
    if (queryIntent) {
      const snapshot = await loadSnapshot(user.id);
      const reply = mergeReply(helpReply, buildQueryReply(queryIntent, snapshot));
      return NextResponse.json<AssistantResponseBody>({
        kind: "answer",
        reply,
        suggestions: PRODUCT_HELP_SUGGESTIONS,
      });
    }

    if (helpReply) {
      return NextResponse.json<AssistantResponseBody>({
        kind: "answer",
        reply: helpReply,
        suggestions: PRODUCT_HELP_SUGGESTIONS,
      });
    }

    return NextResponse.json<AssistantResponseBody>({
      kind: "answer",
      reply:
        "I can answer financial questions and create entries for investments, stocks, loans, insurance, borrow/lend, and reminders. Try: 'What is my net worth?' or 'Add a loan from HDFC, EMI 21500, remaining balance 1840000'.",
      suggestions: [
        "What is my net worth?",
        "Show my upcoming reminders",
        "What does this website do?",
        "How is net worth calculated?",
        "Add a new investment",
        "What can the AI Import feature do?",
      ],
    });
  } catch (error) {
    return NextResponse.json<AssistantResponseBody>(
      {
        kind: "error",
        reply: error instanceof Error ? error.message : "Assistant failed to process the request.",
      },
      { status: 500 },
    );
  }
}
