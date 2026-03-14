export type InvestmentType =
  | "Stocks"
  | "SIP / Mutual Fund"
  | "NPS"
  | "EPF"
  | "PPF"
  | "Fixed Deposit"
  | "ULIP";

export type BorrowLendType = "Borrow" | "Lend";
export type PaymentStatus = "Pending" | "Paid" | "Overdue";

export interface Profile {
  id: string;
  full_name?: string;
  email?: string;
  mobile_number?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Asset {
  id: string;
  user_id: string;
  name: string;
  category: string;
  amount: number;
  created_at?: string;
}

export interface Investment {
  id: string;
  user_id: string;
  investment_name: string;
  investment_type: InvestmentType;
  invested_amount: number;
  current_value: number;
  monthly_sip_amount?: number;
  notes?: string;
}

export interface StockHolding {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string;
  quantity: number;
  buy_price: number;
  buy_date: string;
  current_price: number;
  notes?: string;
}

export interface Loan {
  id: string;
  user_id: string;
  loan_name: string;
  lender: string;
  original_amount: number;
  interest_rate: number;
  emi: number;
  tenure_months: number;
  start_date: string;
  remaining_balance: number;
  due_date: string;
  notes?: string;
}

export interface BorrowLendEntry {
  id: string;
  user_id: string;
  person_name: string;
  amount: number;
  type: BorrowLendType;
  transaction_date: string;
  due_date: string;
  payment_status: PaymentStatus;
  notes?: string;
}

export interface InsurancePolicy {
  id: string;
  user_id: string;
  policy_name: string;
  policy_type: string;
  provider: string;
  premium_amount: number;
  coverage_amount: number;
  payment_frequency: string;
  amount_paid: number;
  start_date: string;
  renewal_date: string;
  status: "Active" | "Lapsed" | "Pending";
  notes?: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  category: "SIP" | "EMI" | "Insurance" | "Borrow/Lend";
  due_date: string;
  amount?: number;
  is_completed: boolean;
  source_module?: "loans" | "insurance_policies" | "investments" | "borrow_lend_entries" | "manual";
  source_record_id?: string;
  is_manual?: boolean;
  reminder_type?: string;
  status?: "Pending" | "Completed" | "Overdue";
  created_at?: string;
}

export interface UploadedStatementImport {
  id: string;
  user_id: string;
  file_name: string;
  statement_type: string;
  extraction_status: "pending" | "processed" | "failed";
  extracted_preview?: Record<string, unknown>;
  uploaded_at?: string;
}
