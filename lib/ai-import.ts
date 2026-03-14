import type { BorrowLendEntry, InsurancePolicy, Investment, Loan, StockHolding } from "@/types/financial";

export type DetectedModule = "loans" | "insurance_policies" | "investments" | "stock_holdings" | "borrow_lend_entries";

export interface DetectedResult {
  module: DetectedModule;
  confidence: number;
  rawText: string;
}

const keywordMap: Record<DetectedModule, string[]> = {
  loans: ["emi", "interest", "lender", "loan", "balance", "tenure", "roi", "repay"],
  insurance_policies: ["policy", "premium", "coverage", "renewal", "insurer", "sum insured", "claim"],
  investments: ["sip", "mutual fund", "nav", "current value", "folio", "fund", "aum", "scheme", "return"],
  stock_holdings: ["ticker", "avg price", "quantity", "shares", "stock", "isin", "exchange"],
  borrow_lend_entries: ["borrow", "lend", "due", "payback", "owed", "lender", "borrower"],
};

export const classifyDocument = (rawText: string, fileNameHint?: string): DetectedResult => {
  const text = `${fileNameHint ?? ""} ${rawText}`.toLowerCase();
  let best: DetectedModule = "investments";
  let score = 0;

  (Object.entries(keywordMap) as [DetectedModule, string[]][]).forEach(([mod, keys]) => {
    const hits = keys.reduce((acc, key) => (text.includes(key) ? acc + 1 : acc), 0);
    if (hits >= score) {
      score = hits;
      best = mod;
    }
  });

  const confidence = Math.min(0.25 + score * 0.15, 0.95);
  return { module: best, confidence, rawText };
};

export function extractFields(module: DetectedModule, rawText: string): { payload: Record<string, unknown>; inferred: string[] } {
  const numberFromText = (label: string, fallback: number) => {
    const match = new RegExp(`${label}[:\\-]?\\s*([\\d,\\.]+)`, "i").exec(rawText);
    if (!match) return fallback;
    return Number(match[1].replace(/,/g, "")) || fallback;
  };

  const inferred: string[] = [];
  const mark = (key: string, usedFallback: boolean) => {
    if (usedFallback) inferred.push(key);
  };

  switch (module) {
    case "loans": {
      const lenderMatch = rawText.match(/hdfc|icici|axis|sbi|kotak|idfc/i)?.[0];
      const payload: Partial<Loan> = {
        loan_name: "Detected Loan",
        lender: lenderMatch ?? "Detected Lender",
        original_amount: numberFromText("amount", 500000),
        interest_rate: numberFromText("interest", 8.5),
        emi: numberFromText("emi", 15000),
        tenure_months: 120,
        remaining_balance: numberFromText("balance", 420000),
        due_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25).toISOString().slice(0, 10),
      };
      mark("lender", !lenderMatch);
      return { payload, inferred };
    }
    case "insurance_policies": {
      const providerMatch = rawText.match(/hdfc|icici|star|lic|sbi|tata/i)?.[0];
      const payload: Partial<InsurancePolicy> = {
        policy_name: "Detected Policy",
        policy_type: /health|term|life/i.test(rawText) ? `${rawText.match(/health|term|life/i)?.[0]} Insurance` : "Insurance",
        provider: providerMatch ?? "Insurer",
        premium_amount: numberFromText("premium", 12000),
        coverage_amount: numberFromText("coverage", 1000000),
        payment_frequency: /monthly|quarterly|yearly/i.exec(rawText)?.[0] ?? "Yearly",
        start_date: new Date().toISOString().slice(0, 10),
        renewal_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 300).toISOString().slice(0, 10),
        status: "Active",
      };
      mark("provider", !providerMatch);
      return { payload, inferred };
    }
    case "investments": {
      const nameMatch = rawText.match(/\b[A-Z][A-Za-z\s]{3,}(fund|growth|equity)\b/i)?.[0];
      const payload: Partial<Investment> = {
        investment_name: nameMatch ?? "Detected Investment",
        investment_type: /sip|mutual fund/i.test(rawText) ? "SIP / Mutual Fund" : "Stocks",
        invested_amount: numberFromText("invested", 250000),
        current_value: numberFromText("current", 300000),
        monthly_sip_amount: numberFromText("sip", 5000),
        notes: undefined,
      };
      mark("investment_name", !nameMatch);
      return { payload, inferred };
    }
    case "stock_holdings": {
      const tickerMatch = /[A-Z]{3,5}/.exec(rawText)?.[0];
      const payload: Partial<StockHolding> = {
        ticker: tickerMatch ?? "TCS",
        company_name: "Detected Company",
        quantity: numberFromText("qty", 10),
        buy_price: numberFromText("buy", 1000),
        buy_date: new Date().toISOString().slice(0, 10),
        current_price: numberFromText("price", 1200),
        notes: undefined,
      };
      mark("ticker", !tickerMatch);
      return { payload, inferred };
    }
    case "borrow_lend_entries": {
      const payload: Partial<BorrowLendEntry> = {
        person_name: "Detected Contact",
        amount: numberFromText("amount", 20000),
        type: /borrow/i.test(rawText) ? "Borrow" : "Lend",
        transaction_date: new Date().toISOString().slice(0, 10),
        due_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45).toISOString().slice(0, 10),
        payment_status: "Pending",
      };
      return { payload, inferred };
    }
  }
}

export const allowedFileTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp", "application/pdf"];
