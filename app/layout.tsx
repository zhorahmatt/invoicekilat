import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { ThemeScript } from "@/components/ThemeToggle";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jbMono = JetBrains_Mono({
  variable: "--font-jbmono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Invoice Kilat",
  description: "Invoicing by Invoice Kilat",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${hanken.variable} ${jbMono.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body>
        <div
          style={{
            display: "flex",
            minHeight: "100vh",
            width: "100%",
            background: "var(--bg)",
            color: "var(--text)",
          }}
        >
          <Sidebar />
          <main style={{ flex: 1, minWidth: 0, height: "100vh", overflow: "auto" }}>
            <Header />
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
