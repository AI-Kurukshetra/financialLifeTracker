import type {
  Asset,
  BorrowLendEntry,
  InsurancePolicy,
  Investment,
  Loan,
  Reminder,
  StockHolding,
} from "@/types/financial";

export const DEMO_USER_ID = "00000000-0000-0000-0000-000000000000";

export const demoAssets: Asset[] = [
  { id: "asset-1", user_id: DEMO_USER_ID, name: "Emergency Cash", category: "Cash", amount: 250000 },
  { id: "asset-2", user_id: DEMO_USER_ID, name: "Savings Account", category: "Bank", amount: 420000 },
  { id: "asset-3", user_id: DEMO_USER_ID, name: "Gold ETF", category: "Commodity", amount: 180000 },
];

export const demoInvestments: Investment[] = [
  { id: "inv-1", user_id: DEMO_USER_ID, investment_name: "Axis Bluechip SIP", investment_type: "SIP / Mutual Fund", invested_amount: 420000, current_value: 512000, monthly_sip_amount: 18000, notes: "Long-term large cap" },
  { id: "inv-2", user_id: DEMO_USER_ID, investment_name: "EPF Corpus", investment_type: "EPF", invested_amount: 690000, current_value: 790000, notes: "Employer + employee" },
  { id: "inv-3", user_id: DEMO_USER_ID, investment_name: "PPF Account", investment_type: "PPF", invested_amount: 300000, current_value: 338000 },
  { id: "inv-4", user_id: DEMO_USER_ID, investment_name: "NPS Tier I", investment_type: "NPS", invested_amount: 250000, current_value: 282500 },
  { id: "inv-5", user_id: DEMO_USER_ID, investment_name: "ICICI FD", investment_type: "Fixed Deposit", invested_amount: 400000, current_value: 429000 },
  { id: "inv-6", user_id: DEMO_USER_ID, investment_name: "ULIP Wealth Plus", investment_type: "ULIP", invested_amount: 210000, current_value: 245000, notes: "Insurance-linked investment" },
];

export const demoStocks: StockHolding[] = [
  { id: "stk-1", user_id: DEMO_USER_ID, ticker: "TCS", company_name: "Tata Consultancy Services", quantity: 28, buy_price: 3350, buy_date: "2024-03-06", current_price: 3970 },
  { id: "stk-2", user_id: DEMO_USER_ID, ticker: "INFY", company_name: "Infosys", quantity: 40, buy_price: 1490, buy_date: "2024-10-11", current_price: 1760 },
];

export const demoLoans: Loan[] = [
  { id: "loan-1", user_id: DEMO_USER_ID, loan_name: "Home Loan", lender: "HDFC Bank", original_amount: 4200000, interest_rate: 8.45, emi: 38600, tenure_months: 240, start_date: "2023-01-05", remaining_balance: 3920000, due_date: "2026-03-20" },
  { id: "loan-2", user_id: DEMO_USER_ID, loan_name: "Car Loan", lender: "ICICI Bank", original_amount: 780000, interest_rate: 9.8, emi: 17800, tenure_months: 60, start_date: "2024-07-01", remaining_balance: 642000, due_date: "2026-03-18" },
  { id: "loan-3", user_id: DEMO_USER_ID, loan_name: "Personal Loan", lender: "Axis Bank", original_amount: 250000, interest_rate: 13.1, emi: 11250, tenure_months: 36, start_date: "2025-02-01", remaining_balance: 219000, due_date: "2026-03-16" },
];

export const demoBorrowLend: BorrowLendEntry[] = [
  { id: "bl-1", user_id: DEMO_USER_ID, person_name: "Rahul", amount: 85000, type: "Lend", transaction_date: "2025-11-10", due_date: "2026-04-01", payment_status: "Pending", notes: "Business support" },
  { id: "bl-2", user_id: DEMO_USER_ID, person_name: "Family", amount: 120000, type: "Borrow", transaction_date: "2025-09-21", due_date: "2026-03-28", payment_status: "Pending", notes: "Renovation" },
];

export const demoInsurance: InsurancePolicy[] = [
  { id: "ins-1", user_id: DEMO_USER_ID, policy_name: "Health Secure", policy_type: "Health Insurance", provider: "Star Health", premium_amount: 22000, coverage_amount: 1000000, payment_frequency: "Yearly", amount_paid: 22000, start_date: "2025-01-12", renewal_date: "2026-04-15", status: "Active" },
  { id: "ins-2", user_id: DEMO_USER_ID, policy_name: "Drive Shield", policy_type: "Car Insurance", provider: "HDFC Ergo", premium_amount: 14500, coverage_amount: 700000, payment_frequency: "Yearly", amount_paid: 14500, start_date: "2025-05-01", renewal_date: "2026-05-01", status: "Active" },
  { id: "ins-3", user_id: DEMO_USER_ID, policy_name: "Life Guard Term", policy_type: "Term Insurance", provider: "LIC", premium_amount: 32000, coverage_amount: 8000000, payment_frequency: "Yearly", amount_paid: 32000, start_date: "2024-08-20", renewal_date: "2026-08-20", status: "Active" },
  { id: "ins-4", user_id: DEMO_USER_ID, policy_name: "ULIP Policy", policy_type: "ULIP", provider: "SBI Life", premium_amount: 60000, coverage_amount: 1500000, payment_frequency: "Yearly", amount_paid: 60000, start_date: "2024-03-10", renewal_date: "2026-03-25", status: "Active" },
];

export const demoReminders: Reminder[] = [
  { id: "rem-1", user_id: DEMO_USER_ID, title: "Axis Bluechip SIP", category: "SIP", due_date: "2026-03-15", amount: 18000, is_completed: false },
  { id: "rem-2", user_id: DEMO_USER_ID, title: "Home Loan EMI", category: "EMI", due_date: "2026-03-20", amount: 38600, is_completed: false },
  { id: "rem-3", user_id: DEMO_USER_ID, title: "Health Insurance Renewal", category: "Insurance", due_date: "2026-04-15", amount: 22000, is_completed: false },
  { id: "rem-4", user_id: DEMO_USER_ID, title: "Payment from Rahul", category: "Borrow/Lend", due_date: "2026-04-01", amount: 85000, is_completed: false },
];
