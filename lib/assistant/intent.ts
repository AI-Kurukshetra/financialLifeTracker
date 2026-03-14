import type { Reminder } from "@/types/financial";

export type AssistantModule =
  | "investments"
  | "stock_holdings"
  | "loans"
  | "insurance_policies"
  | "borrow_lend_entries"
  | "reminders";

export type AssistantQueryIntent =
  | "net_worth"
  | "total_investments"
  | "loans_summary"
  | "insurance_summary"
  | "money_receive_pay"
  | "reminders_week"
  | "stocks_summary"
  | "financial_health"
  | "dashboard_summary";

export interface AssistantDraft {
  module: AssistantModule;
  fields: Record<string, string | number | boolean | undefined>;
  missingFields: string[];
}

const FIELD_LABELS: Record<string, string> = {
  investment_name: "investment name",
  invested_amount: "invested amount",
  ticker: "stock ticker",
  quantity: "quantity",
  buy_price: "buy price",
  loan_name: "loan name",
  lender: "lender",
  emi: "EMI",
  remaining_balance: "remaining balance",
  policy_name: "policy name",
  coverage_amount: "coverage amount",
  renewal_date: "renewal date",
  person_name: "person name",
  amount: "amount",
  type: "borrow/lend type",
  title: "reminder title",
  due_date: "due date",
};

const REQUIRED_FIELDS: Record<AssistantModule, string[]> = {
  investments: ["investment_name", "invested_amount"],
  stock_holdings: ["ticker", "quantity", "buy_price"],
  loans: ["loan_name", "lender", "emi", "remaining_balance"],
  insurance_policies: ["policy_name", "coverage_amount", "renewal_date"],
  borrow_lend_entries: ["person_name", "amount", "type"],
  reminders: ["title", "due_date"],
};

const NUMERIC_FIELDS: Set<string> = new Set([
  "invested_amount",
  "current_value",
  "monthly_sip_amount",
  "quantity",
  "buy_price",
  "current_price",
  "original_amount",
  "interest_rate",
  "emi",
  "tenure_months",
  "remaining_balance",
  "premium_amount",
  "coverage_amount",
  "amount_paid",
  "amount",
]);

const DATE_FIELDS: Set<string> = new Set(["buy_date", "start_date", "due_date", "renewal_date", "transaction_date"]);
const ISO_DATE_RE = /\b(20\d{2}-\d{2}-\d{2})\b/;

function parseNumber(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, "").replace(/[^\d.-]/g, "");
  if (!cleaned) return undefined;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
}

function extractFirstAmount(text: string): number | undefined {
  const amountMatch = text.match(/(?:rs\.?|inr)?\s*([0-9][0-9,]*(?:\.[0-9]+)?)/i);
  return amountMatch ? parseNumber(amountMatch[1]) : undefined;
}

function extractDate(text: string): string | undefined {
  const match = text.match(ISO_DATE_RE);
  return match ? match[1] : undefined;
}

function titleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function detectQueryIntent(message: string): AssistantQueryIntent | null {
  const lower = message.toLowerCase();
  if (lower.includes("net worth")) return "net_worth";
  if (lower.includes("total investment") || lower.includes("how much investment")) return "total_investments";
  if ((lower.includes("how many loans") || lower.includes("total loans")) && !lower.includes("insurance")) return "loans_summary";
  if (lower.includes("insurance") && (lower.includes("active") || lower.includes("coverage") || lower.includes("policy"))) return "insurance_summary";
  if (lower.includes("receive") || lower.includes("pay")) return "money_receive_pay";
  if (
    lower.includes("reminder") &&
    (lower.includes("week") || lower.includes("due soon") || lower.includes("upcoming") || lower.includes("next"))
  )
    return "reminders_week";
  if (lower.includes("stock portfolio") || (lower.includes("stock") && lower.includes("summary"))) return "stocks_summary";
  if (lower.includes("financial health")) return "financial_health";
  if (lower.includes("summary") || lower.includes("dashboard")) return "dashboard_summary";
  return null;
}

export function detectCreateModule(message: string): AssistantModule | null {
  const lower = message.toLowerCase();
  if (/(stock|ticker|quantity|buy price|portfolio)/.test(lower)) return "stock_holdings";
  if (/(loan|emi|lender|remaining balance)/.test(lower)) return "loans";
  if (/(insurance|policy|coverage|renewal)/.test(lower)) return "insurance_policies";
  if (/(borrow|lend|lent|borrowed)/.test(lower)) return "borrow_lend_entries";
  if (/(reminder|due on|due date)/.test(lower)) return "reminders";
  if (/(investment|sip|mutual fund|ppf|epf|nps|fd)/.test(lower)) return "investments";
  return null;
}

export function isCreateIntent(message: string): boolean {
  return /\b(add|create|record|insert|save)\b/i.test(message);
}

export function isLikelyQuestion(message: string): boolean {
  const lower = message.trim().toLowerCase();
  return (
    lower.endsWith("?") ||
    /^(what|how|show|which|when|where|why|can you|could you|list|give me)\b/.test(lower) ||
    /\b(total|summary|upcoming|due soon|net worth)\b/.test(lower)
  );
}

export function isCreateCommandIntent(message: string): boolean {
  const lower = message.trim().toLowerCase();
  const hasCreateVerb = /\b(add|create|record|insert|save|log)\b/.test(lower);
  const hasPersonalTransactionVerb = /\bi\s+(lent|borrowed)\b/.test(lower);
  const hasNewEntityVerb = /\bnew\s+(investment|stock|loan|policy|insurance|reminder|entry)\b/.test(lower);
  if (isLikelyQuestion(lower) && !hasCreateVerb && !hasPersonalTransactionVerb && !hasNewEntityVerb) return false;
  if (hasCreateVerb) return true;
  if (hasPersonalTransactionVerb) return true;
  if (hasNewEntityVerb) return true;
  return false;
}

function extractFieldsForModule(module: AssistantModule, message: string) {
  const lower = message.toLowerCase();
  const amount = extractFirstAmount(message);
  const date = extractDate(message);
  const fields: AssistantDraft["fields"] = {};

  if (module === "investments") {
    const nameMatch = message.match(/(?:in|investment(?: of)?)(?:\s+)([a-zA-Z][a-zA-Z0-9\s&.-]{2,60})/i);
    fields.investment_name = nameMatch ? titleCase(nameMatch[1]) : undefined;
    fields.investment_type = /nps/i.test(lower)
      ? "NPS"
      : /epf/i.test(lower)
        ? "EPF"
        : /ppf/i.test(lower)
          ? "PPF"
          : /fixed deposit|fd/i.test(lower)
            ? "Fixed Deposit"
            : /stocks?/i.test(lower)
              ? "Stocks"
              : "SIP / Mutual Fund";
    fields.invested_amount = amount;
    fields.current_value = amount;
    const sipMatch = message.match(/sip(?: amount)?\s*([0-9][0-9,]*)/i);
    fields.monthly_sip_amount = sipMatch ? parseNumber(sipMatch[1]) : undefined;
    return fields;
  }

  if (module === "stock_holdings") {
    const tickerMatch = message.match(/\b([A-Z]{2,10})\b/);
    fields.ticker = tickerMatch ? tickerMatch[1] : undefined;
    fields.company_name = fields.ticker ? String(fields.ticker) : undefined;
    const qtyMatch = message.match(/(?:qty|quantity)\s*(?:of)?\s*([0-9][0-9,]*)/i);
    fields.quantity = qtyMatch ? parseNumber(qtyMatch[1]) : undefined;
    const buyPriceMatch = message.match(/buy price\s*([0-9][0-9,]*)/i);
    fields.buy_price = buyPriceMatch ? parseNumber(buyPriceMatch[1]) : undefined;
    const currentPriceMatch = message.match(/current price\s*([0-9][0-9,]*)/i);
    fields.current_price = currentPriceMatch ? parseNumber(currentPriceMatch[1]) : undefined;
    return fields;
  }

  if (module === "loans") {
    const lenderMatch = message.match(/from\s+([a-zA-Z][a-zA-Z\s&.-]{2,50})(?=,| with| emi| remaining|$)/i);
    const typeMatch = message.match(/\b(home|car|personal|education|business)\s+loan\b/i);
    fields.loan_name = typeMatch ? `${titleCase(typeMatch[1])} Loan` : /loan/i.test(lower) ? "Loan" : undefined;
    fields.lender = lenderMatch ? titleCase(lenderMatch[1]) : undefined;
    const emiMatch = message.match(/emi\s*([0-9][0-9,]*)/i);
    fields.emi = emiMatch ? parseNumber(emiMatch[1]) : undefined;
    const remMatch = message.match(/(?:remaining balance|balance)\s*([0-9][0-9,]*)/i);
    fields.remaining_balance = remMatch ? parseNumber(remMatch[1]) : undefined;
    const rateMatch = message.match(/interest(?: rate)?\s*([0-9]+(?:\.[0-9]+)?)/i);
    fields.interest_rate = rateMatch ? parseNumber(rateMatch[1]) : undefined;
    fields.due_date = date;
    return fields;
  }

  if (module === "insurance_policies") {
    const policyMatch = message.match(/(?:add|create)\s+([a-zA-Z][a-zA-Z\s-]{2,50})\s+insurance/i);
    fields.policy_name = policyMatch ? `${titleCase(policyMatch[1])} Insurance` : /insurance/i.test(lower) ? "Insurance Policy" : undefined;
    fields.policy_type = /term/i.test(lower)
      ? "Term Insurance"
      : /health/i.test(lower)
        ? "Health Insurance"
        : /car/i.test(lower)
          ? "Car Insurance"
          : "Insurance";
    const coverageMatch = message.match(/coverage\s*([0-9][0-9,]*)/i);
    fields.coverage_amount = coverageMatch ? parseNumber(coverageMatch[1]) : amount;
    const premiumMatch = message.match(/premium\s*([0-9][0-9,]*)/i);
    fields.premium_amount = premiumMatch ? parseNumber(premiumMatch[1]) : undefined;
    fields.renewal_date = date;
    return fields;
  }

  if (module === "borrow_lend_entries") {
    const lendMatch = message.match(/(?:lent|lend)\s+([a-zA-Z][a-zA-Z\s]{1,40})/i);
    const borrowMatch = message.match(/(?:borrowed|borrow)\s+([a-zA-Z][a-zA-Z\s]{1,40})/i);
    fields.type = /borrowed|borrow/i.test(lower) ? "Borrow" : /lent|lend/i.test(lower) ? "Lend" : undefined;
    fields.person_name = lendMatch ? titleCase(lendMatch[1]) : borrowMatch ? titleCase(borrowMatch[1]) : undefined;
    fields.amount = amount;
    fields.due_date = date;
    return fields;
  }

  const titleMatch = message.match(/reminder(?: for)?\s+(.+?)(?:\s+on\s+20\d{2}-\d{2}-\d{2}|$)/i);
  fields.title = titleMatch ? titleCase(titleMatch[1]) : undefined;
  fields.due_date = date;
  fields.category = /insurance/i.test(lower)
    ? "Insurance"
    : /emi|loan/i.test(lower)
      ? "EMI"
      : /borrow|lend/i.test(lower)
        ? "Borrow/Lend"
        : "SIP";
  return fields;
}

function mergeFields(
  module: AssistantModule,
  base: Record<string, string | number | boolean | undefined>,
  incoming: Record<string, string | number | boolean | undefined>,
  message: string,
) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(incoming)) {
    if (value !== undefined && value !== "") {
      merged[key] = value;
    }
  }

  const missing = REQUIRED_FIELDS[module].filter((key) => merged[key] === undefined || merged[key] === "");
  if (missing.length === 1) {
    const field = missing[0];
    if (NUMERIC_FIELDS.has(field)) {
      const parsed = extractFirstAmount(message);
      if (parsed !== undefined) merged[field] = parsed;
    } else if (DATE_FIELDS.has(field)) {
      const parsed = extractDate(message);
      if (parsed) merged[field] = parsed;
    } else {
      const trimmed = message.trim();
      if (!isAffirmative(trimmed) && !isCancel(trimmed) && trimmed.length > 1) {
        merged[field] = titleCase(trimmed);
      }
    }
  }

  return merged;
}

export function buildDraft(module: AssistantModule, message: string, existing?: AssistantDraft | null): AssistantDraft {
  const extracted = extractFieldsForModule(module, message);
  const merged = mergeFields(module, existing?.fields ?? {}, extracted, message);
  const missingFields = REQUIRED_FIELDS[module].filter((field) => merged[field] === undefined || merged[field] === "");
  return { module, fields: merged, missingFields };
}

export function labelMissingFields(fields: string[]): string {
  return fields.map((key) => FIELD_LABELS[key] ?? key).join(", ");
}

function formatValue(value: string | number | boolean | undefined) {
  if (value === undefined || value === null || value === "") return "-";
  return String(value);
}

export function draftSummary(draft: AssistantDraft): string {
  const entries = Object.entries(draft.fields).filter(([, value]) => value !== undefined && value !== "");
  const lines = entries.map(([key, value]) => `${key.replace(/_/g, " ")}: ${formatValue(value)}`);
  return lines.join("\n");
}

export function isAffirmative(message: string): boolean {
  return /\b(yes|confirm|save|ok|go ahead|sure)\b/i.test(message);
}

export function isCancel(message: string): boolean {
  return /\b(cancel|stop|no thanks|discard)\b/i.test(message);
}

export function moduleLabel(module: AssistantModule): string {
  if (module === "stock_holdings") return "Stocks";
  if (module === "insurance_policies") return "Insurance";
  if (module === "borrow_lend_entries") return "Borrow/Lend";
  if (module === "investments") return "Investments";
  if (module === "loans") return "Loans";
  return "Reminders";
}

export function reminderCategoryForModule(module: AssistantModule): Reminder["category"] {
  if (module === "loans") return "EMI";
  if (module === "insurance_policies") return "Insurance";
  if (module === "borrow_lend_entries") return "Borrow/Lend";
  return "SIP";
}
