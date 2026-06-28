"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function titleFor(path: string): [string, string] {
  if (path === "/") return ["Workspace", "Invoices"];
  if (path === "/invoices/new") return ["Invoices", "New invoice"];
  if (path.startsWith("/invoices/")) return ["Invoices", decodeURIComponent(path.split("/")[2] ?? "")];
  if (path.startsWith("/design-system")) return ["Brand", "Design system"];
  if (path.startsWith("/settings")) return ["Account", "Business profile"];
  return ["Workspace", "Invoices"];
}

export default function Header() {
  const path = usePathname();
  const [crumb, pageTitle] = titleFor(path);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px 34px",
        background: "color-mix(in srgb,var(--bg) 78%,transparent)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div>
        <div style={{ fontSize: 12, color: "var(--text-3)", fontWeight: 500 }}>{crumb}</div>
        <h1 style={{ margin: "1px 0 0", fontSize: 21, fontWeight: 700, letterSpacing: "-.02em" }}>
          {pageTitle}
        </h1>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            borderRadius: 10,
            border: "1px solid var(--border)",
            background: "var(--surface)",
            color: "var(--text-2)",
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4-4" strokeLinecap="round" />
          </svg>
          <span>Search</span>
          <kbd
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              background: "var(--surface-2)",
              borderRadius: 5,
              padding: "1px 5px",
            }}
          >
            ⌘K
          </kbd>
        </div>
        <Link
          href="/invoices/new"
          className="hbright"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 14px",
            border: "none",
            borderRadius: 10,
            background: "var(--accent)",
            color: "var(--accent-fg)",
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New invoice
        </Link>
      </div>
    </header>
  );
}
