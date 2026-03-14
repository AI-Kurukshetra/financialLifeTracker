
# AGENTS.md

## Financial Life Tracker
Your Complete Financial Life in One Dashboard — Personal Finance SaaS

---

## Project Overview
Financial Life Tracker is a web application that helps users manage their complete financial life from a single dashboard. 
It allows individuals to track investments, loans, insurance policies, and personal borrow/lend transactions in one place, 
replacing the need to check multiple apps and websites.

---

## Problem Statement
Individuals manage their finances across multiple disconnected platforms — investment apps, bank portals, 
insurance dashboards, and informal spreadsheets. This fragmentation makes it impossible to get a clear 
picture of one's real net worth, upcoming liabilities, or overall financial health.

---

## Our Solution
A unified financial dashboard that aggregates investments, loans, insurance policies, and informal 
lending/borrowing transactions. Users get a single net worth view, upcoming payment reminders, 
and a holistic financial health score.

---

## Target Users
- Salaried professionals managing multiple financial products
- Individuals with active loans and SIPs
- People who lend/borrow informally
- Anyone seeking a clear net worth snapshot

---

## Key Features
- Investment portfolio tracking (stocks, mutual funds, fixed deposits)
- Loan management with EMI schedules
- Insurance policy tracker with renewal alerts
- Personal borrow/lend ledger
- Net worth calculation and visualization
- Upcoming payment and renewal reminders
- Financial health score

---

## Tech Stack
Frontend: Next.js (App Router)  
Backend / Database: Supabase  
Deployment: Vercel  
Styling: Tailwind CSS  
Charts: Recharts or Chart.js  
AI Tool: Codex CLI

---

## Core Financial Logic
Net Worth = Assets + Money to Receive − Loans − Money to Pay

Dashboard should clearly show:
- Total Assets
- Total Investments
- Total Loans
- Money to Receive
- Money to Pay
- Insurance Coverage
- Net Worth

---

## Development Phases

### Phase 1 (UI / MVP)
Focus on visual experience and core modules.

Modules:
- Dashboard
- Investment Tracker
- Loan Manager
- Insurance Policy Tracker
- Borrow / Lend Tracker
- Future Wealth Calculator
- Financial Health Score
- Reminder Section
- AI Screenshot Import UI

No authentication or live APIs required in Phase 1.

### Phase 2 (Backend Integration)
Add full functionality:

- Supabase Authentication
- Database integration
- Live stock price API
- AI extraction for screenshot imports
- Dynamic reminders

---

## Application Pages
- Dashboard
- Investments
- Stock Portfolio
- Loans
- Borrow / Lend
- Insurance
- Future Wealth Calculator
- Reminders
- AI Import
- Profile

---

## UI Guidelines
The application should follow modern fintech design principles:

- Light theme
- Clean card-based layout
- Large readable typography
- Soft shadows
- Rounded corners
- Minimal navigation
- Mobile responsive

Avoid cluttered or complex admin-style dashboards.

---

## Database Model (Supabase)

Tables:

profiles  
investments  
stock_holdings  
loans  
insurance_policies  
borrow_lend_entries  
reminders  
uploaded_statement_imports  

Each record must belong to a specific authenticated user.

---

## Demo Data
Include realistic demo data:

- SIP mutual funds
- EPF
- PPF
- Fixed deposits
- Stock holdings (TCS, Infosys)
- Home loan
- Car loan
- Health insurance
- Term insurance
- Money lent to friend
- Money borrowed from family

---

## Deployment
The application must be deployable on **Vercel**.

Use environment variables for:
- Supabase URL
- Supabase keys
- API keys

Never commit credentials to the repository.

---

## Success Criteria
When a user opens the dashboard they should immediately understand:

- total investments
- total loans
- insurance coverage
- money to receive
- money to pay
- upcoming payments
- overall net worth

The application should feel like a **modern personal finance command center**.
