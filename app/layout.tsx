import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Financial Life Tracker",
  description: "Track investments, loans, insurance, and personal transactions in one modern finance dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
