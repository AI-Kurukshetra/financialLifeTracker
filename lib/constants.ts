export const APP_ROUTES = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/investments", label: "Investments" },
  { href: "/stocks", label: "Stocks" },
  { href: "/loans", label: "Loans" },
  { href: "/borrow-lend", label: "Borrow / Lend" },
  { href: "/insurance", label: "Insurance" },
  { href: "/reminders", label: "Reminders" },
  { href: "/ai-import", label: "AI Import" },
  { href: "/profile", label: "Profile" },
] as const;

export const PROTECTED_PATHS = APP_ROUTES.map((route) => route.href);
