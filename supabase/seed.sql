-- Demo seed data for a single user.
-- Replace the UUID below with a real auth user id from your project.

-- Example:
-- \set user_id '00000000-0000-0000-0000-000000000000'

-- In Supabase SQL editor, replace :'user_id' manually with your UUID.

insert into public.assets (user_id, name, category, amount)
values
  ('00000000-0000-0000-0000-000000000000', 'Emergency Cash', 'Cash', 250000),
  ('00000000-0000-0000-0000-000000000000', 'Savings Account', 'Bank', 420000),
  ('00000000-0000-0000-0000-000000000000', 'Gold ETF', 'Commodity', 180000);

insert into public.investments (user_id, investment_name, investment_type, invested_amount, current_value, monthly_sip_amount, notes)
values
  ('00000000-0000-0000-0000-000000000000', 'Axis Bluechip SIP', 'SIP / Mutual Fund', 420000, 512000, 18000, 'Long-term large cap'),
  ('00000000-0000-0000-0000-000000000000', 'EPF Corpus', 'EPF', 690000, 790000, null, 'Employer + employee'),
  ('00000000-0000-0000-0000-000000000000', 'PPF Account', 'PPF', 300000, 338000, null, null),
  ('00000000-0000-0000-0000-000000000000', 'NPS Tier I', 'NPS', 250000, 282500, null, null),
  ('00000000-0000-0000-0000-000000000000', 'ICICI FD', 'Fixed Deposit', 400000, 429000, null, null),
  ('00000000-0000-0000-0000-000000000000', 'ULIP Wealth Plus', 'ULIP', 210000, 245000, null, 'Insurance-linked investment');

insert into public.stock_holdings (user_id, ticker, company_name, quantity, buy_price, buy_date, current_price, notes)
values
  ('00000000-0000-0000-0000-000000000000', 'TCS', 'Tata Consultancy Services', 28, 3350, '2024-03-06', 3970, null),
  ('00000000-0000-0000-0000-000000000000', 'INFY', 'Infosys', 40, 1490, '2024-10-11', 1760, null);

insert into public.loans (user_id, loan_name, lender, original_amount, interest_rate, emi, tenure_months, start_date, remaining_balance, due_date, notes)
values
  ('00000000-0000-0000-0000-000000000000', 'Home Loan', 'HDFC Bank', 4200000, 8.45, 38600, 240, '2023-01-05', 3920000, '2026-03-20', null),
  ('00000000-0000-0000-0000-000000000000', 'Car Loan', 'ICICI Bank', 780000, 9.80, 17800, 60, '2024-07-01', 642000, '2026-03-18', null),
  ('00000000-0000-0000-0000-000000000000', 'Personal Loan', 'Axis Bank', 250000, 13.10, 11250, 36, '2025-02-01', 219000, '2026-03-16', null);

insert into public.borrow_lend_entries (user_id, person_name, amount, type, transaction_date, due_date, payment_status, notes)
values
  ('00000000-0000-0000-0000-000000000000', 'Rahul', 85000, 'Lend', '2025-11-10', '2026-04-01', 'Pending', 'Business support'),
  ('00000000-0000-0000-0000-000000000000', 'Family', 120000, 'Borrow', '2025-09-21', '2026-03-28', 'Pending', 'Renovation');

insert into public.insurance_policies (user_id, policy_name, policy_type, provider, premium_amount, coverage_amount, payment_frequency, amount_paid, start_date, renewal_date, status, notes)
values
  ('00000000-0000-0000-0000-000000000000', 'Health Secure', 'Health Insurance', 'Star Health', 22000, 1000000, 'Yearly', 22000, '2025-01-12', '2026-04-15', 'Active', null),
  ('00000000-0000-0000-0000-000000000000', 'Drive Shield', 'Car Insurance', 'HDFC Ergo', 14500, 700000, 'Yearly', 14500, '2025-05-01', '2026-05-01', 'Active', null),
  ('00000000-0000-0000-0000-000000000000', 'Life Guard Term', 'Term Insurance', 'LIC', 32000, 8000000, 'Yearly', 32000, '2024-08-20', '2026-08-20', 'Active', null),
  ('00000000-0000-0000-0000-000000000000', 'ULIP Policy', 'ULIP', 'SBI Life', 60000, 1500000, 'Yearly', 60000, '2024-03-10', '2026-03-25', 'Active', null);

insert into public.reminders (user_id, title, category, due_date, amount, is_completed)
values
  ('00000000-0000-0000-0000-000000000000', 'Axis Bluechip SIP', 'SIP', '2026-03-15', 18000, false),
  ('00000000-0000-0000-0000-000000000000', 'Home Loan EMI', 'EMI', '2026-03-20', 38600, false),
  ('00000000-0000-0000-0000-000000000000', 'Health Insurance Renewal', 'Insurance', '2026-04-15', 22000, false),
  ('00000000-0000-0000-0000-000000000000', 'Payment from Rahul', 'Borrow/Lend', '2026-04-01', 85000, false);
