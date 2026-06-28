"use client";

import { useRouter } from "next/navigation";
import { fmt } from "@/lib/money";
import { type Invoice } from "@/lib/invoice";
import ClientLogo from "./ClientLogo";
import StatusBadge from "./StatusBadge";

const COLS = "1.6fr 1fr 1fr 1.1fr 0.9fr";

export default function InvoiceTable({ rows }: { rows: Invoice[] }) {
  const router = useRouter();

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: COLS,
          gap: 12,
          padding: "13px 22px",
          borderBottom: "1px solid var(--border)",
          fontSize: 11,
          fontWeight: 600,
          color: "var(--text-3)",
          letterSpacing: ".05em",
          textTransform: "uppercase",
        }}
      >
        <span>Client / Invoice</span>
        <span>Issued</span>
        <span>Due</span>
        <span style={{ textAlign: "right" }}>Amount</span>
        <span style={{ textAlign: "right" }}>Status</span>
      </div>

      {rows.length === 0 && (
        <div style={{ padding: "32px 22px", color: "var(--text-3)", fontSize: 13 }}>
          No invoices match.
        </div>
      )}

      {rows.map((r) => (
        <div
          key={r.id}
          onClick={() => router.push(`/invoices/${encodeURIComponent(r.number)}`)}
          className="hinset"
          style={{
            display: "grid",
            gridTemplateColumns: COLS,
            gap: 12,
            alignItems: "center",
            padding: "14px 22px",
            borderBottom: "1px solid var(--border)",
            cursor: "pointer",
            transition: "background .12s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <ClientLogo color={r.color} initials={r.initials} />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 14,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {r.client}
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-3)" }}>
                {r.number}
              </div>
            </div>
          </div>
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>{r.issued}</span>
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>{r.due}</span>
          <span
            style={{
              textAlign: "right",
              fontWeight: 600,
              fontSize: 14,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fmt(r.amount, r.currency)}
          </span>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <StatusBadge status={r.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
