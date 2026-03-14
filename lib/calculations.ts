import type {
  Asset,
  BorrowLendEntry,
  InsurancePolicy,
  Investment,
  Loan,
  Reminder,
  StockHolding,
} from "@/types/financial";

interface TotalsInput {
  assets: Asset[];
  investments: Investment[];
  stocks: StockHolding[];
  loans: Loan[];
  borrowLend: BorrowLendEntry[];
  insurance: InsurancePolicy[];
  reminders: Reminder[];
}

export const calculateStockValue = (stock: StockHolding) => Number(stock.quantity) * Number(stock.current_price);

export const calculateStockCost = (stock: StockHolding) => Number(stock.quantity) * Number(stock.buy_price);

export const computeDashboardTotals = ({
  assets,
  investments,
  stocks,
  loans,
  borrowLend,
  insurance,
  reminders,
}: TotalsInput) => {
  const stockValue = stocks.reduce((sum, stock) => sum + calculateStockValue(stock), 0);
  const investmentValue = investments.reduce((sum, inv) => sum + Number(inv.current_value), 0) + Number(stockValue);
  const assetsValue = assets.reduce((sum, asset) => sum + Number(asset.amount), 0) + Number(investmentValue);
  const totalLoans = loans.reduce((sum, loan) => sum + Number(loan.remaining_balance), 0);
  const moneyToReceive = borrowLend
    .filter((entry) => entry.type === "Lend")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const moneyToPay = borrowLend
    .filter((entry) => entry.type === "Borrow")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const totalInsuranceCoverage = insurance
    .filter((policy) => policy.status === "Active")
    .reduce((sum, policy) => sum + Number(policy.coverage_amount), 0);
  const upcomingReminders = reminders.filter((item) => !item.is_completed).length;

  const netWorth = assetsValue + moneyToReceive - totalLoans - moneyToPay;

  return {
    assetsValue,
    investmentValue,
    totalLoans,
    moneyToReceive,
    moneyToPay,
    totalInsuranceCoverage,
    netWorth,
    upcomingReminders,
  };
};

export const getFinancialHealthScore = (
  investmentValue: number,
  insuranceCoverage: number,
  totalLoans: number,
  moneyToReceive: number,
  moneyToPay: number,
) => {
  const investmentScore = Math.min(30, investmentValue / 100000);
  const coverageScore = Math.min(20, insuranceCoverage / 300000);
  const debtPenalty = Math.min(25, totalLoans / 400000);
  const receivableScore = moneyToReceive > moneyToPay ? 15 : 6;
  const disciplineScore = investmentValue > 0 ? 18 : 4;

  const score = Math.max(0, Math.min(100, Math.round(investmentScore + coverageScore + receivableScore + disciplineScore - debtPenalty)));

  if (score < 40) return { score, label: "Poor" };
  if (score < 60) return { score, label: "Fair" };
  if (score < 80) return { score, label: "Good" };

  return { score, label: "Excellent" };
};
