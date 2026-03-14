export type ProductHelpIntent =
  | "website_overview"
  | "track_capabilities"
  | "dashboard"
  | "investments"
  | "stocks"
  | "loans"
  | "borrow_lend"
  | "insurance"
  | "reminders"
  | "ai_import"
  | "chatbot"
  | "net_worth";

const HELP_RESPONSES: Record<ProductHelpIntent, string> = {
  website_overview:
    "Financial Life Tracker helps you manage your complete financial life in one place. You can track investments, loans, insurance, borrow/lend entries, reminders, and your net worth from a single dashboard.",
  track_capabilities:
    "In this app you can track investments, stocks, loans, insurance policies, borrow/lend records, and reminders.",
  dashboard:
    "The Dashboard gives a unified overview of assets, investments, loans, insurance coverage, money to receive/pay, reminders, and net worth.",
  investments:
    "The Investments module tracks SIPs, mutual funds, EPF, PPF, NPS, fixed deposits, ULIP, and other investment entries with invested amount and current value.",
  stocks:
    "The Stocks module tracks stock holdings like ticker, quantity, buy price, current price, and portfolio value.",
  loans:
    "The Loans module helps manage loan details such as lender, EMI, interest rate, tenure, remaining balance, and due dates.",
  borrow_lend:
    "The Borrow/Lend module records personal money lent or borrowed, including person name, amount, due date, and payment status.",
  insurance:
    "The Insurance module tracks policy details like provider, premium, coverage amount, payment frequency, and renewal dates.",
  reminders:
    "The Reminders module shows both auto-generated and manual reminders for EMI dues, SIPs, policy renewals, and borrow/lend due dates.",
  ai_import:
    "AI Import lets you upload screenshots or statements, detect the right module, review extracted fields, and save records to the correct section.",
  chatbot:
    "The chatbot can explain app features, answer questions from your financial data, and help create entries in investments, stocks, loans, insurance, borrow/lend, and reminders.",
  net_worth:
    "Net worth here is calculated as: Assets + Money to Receive - Loans - Money to Pay.",
};

export const PRODUCT_HELP_SUGGESTIONS = [
  "What does this website do?",
  "Explain the Investments module",
  "How is net worth calculated?",
  "What can the AI Import feature do?",
];

export function getProductHelpReply(intent: ProductHelpIntent) {
  return HELP_RESPONSES[intent];
}

export function detectProductHelpIntent(message: string): ProductHelpIntent | null {
  const lower = message.trim().toLowerCase();

  if (
    /(what does this (website|app) do|what is financial life tracker|about this app|what is this website)/.test(lower)
  ) {
    return "website_overview";
  }
  if (/(what can i track|what can i do here|what can this app track|features?)/.test(lower)) {
    return "track_capabilities";
  }
  if (/(what does the dashboard do|dashboard (module|section|page)|dashboard overview)/.test(lower)) {
    return "dashboard";
  }
  if (/(what is the investments? (module|section|page) for|explain investments|investment module)/.test(lower)) {
    return "investments";
  }
  if (/(what is the stocks? (module|section|page) for|explain stocks|stock module|stock portfolio)/.test(lower)) {
    return "stocks";
  }
  if (/(what is the loans? (module|section|page) for|explain loans|loan module|loans section)/.test(lower)) {
    return "loans";
  }
  if (/(what is borrow\/?lend used for|explain borrow|lend module|borrow\/lend section)/.test(lower)) {
    return "borrow_lend";
  }
  if (/(what does the insurance page track|insurance module|explain insurance|policy tracker)/.test(lower)) {
    return "insurance";
  }
  if (/(what does the reminder module do|reminders? module|upcoming reminders? section)/.test(lower)) {
    return "reminders";
  }
  if (/(what is the ai import feature|ai import|screenshot import|statement import)/.test(lower)) {
    return "ai_import";
  }
  if (/(what can the chatbot do|what can you do|assistant capabilities|help assistant)/.test(lower)) {
    return "chatbot";
  }
  if (/(how does net worth work|how is net worth calculated|net worth formula)/.test(lower)) {
    return "net_worth";
  }

  return null;
}
