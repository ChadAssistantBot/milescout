import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AuthProvider } from "@/lib/auth-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MileScout — Smart Mileage & Expense Tracker",
  description: "Track your business miles and scan receipts for tax deductions. Simple, affordable, mobile-first.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <AuthProvider>
          <div className="min-h-screen pb-20">
            <Header />
            <main className="max-w-2xl mx-auto">{children}</main>
          </div>
          <MobileNav />
        </AuthProvider>
      </body>
    </html>
  );
}
