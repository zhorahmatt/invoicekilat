import { fmt } from "@/lib/money";
import type { Invoice } from "@/lib/invoice";

const card: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 16,
  padding: 20,
  boxShadow: "var(--shadow-sm)",
};

export default function StatCards({ invoices }: { invoices: Invoice[] }) {
  const idr = invoices.filter((i) => i.currency === "IDR");
  const outstanding = idr
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .reduce((s, i) => s + i.amount, 0);
  const paid = idr.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);
  const overdueN = invoices.filter((i) => i.status === "overdue").length;

  const stats = [
    {
      label: "Outstanding",
      value: fmt(outstanding, "IDR"),
      sub: "4 invoices · 3 currencies",
      tag: "IDR",
      tagStyle: {
        fontSize: 11,
        fontWeight: 600,
        color: "var(--text-3)",
        fontFamily: "var(--font-mono)",
      } as React.CSSProperties,
    },
    {
      label: "Paid this month",
      value: fmt(paid, "IDR"),
      sub: "+12% vs May",
      tag: "▲",
      tagStyle: {
        fontSize: 11,
        fontWeight: 700,
        color: "var(--paid-fg)",
        background: "var(--paid-soft)",
        padding: "2px 8px",
        borderRadius: 999,
      } as React.CSSProperties,
    },
    {
      label: "Overdue",
      value: overdueN + " invoice",
      sub: "Lumen Labs · €3,946",
      tag: "!",
      tagStyle: {
        fontSize: 11,
        fontWeight: 700,
        color: "var(--overdue-fg)",
        background: "var(--overdue-soft)",
        padding: "2px 9px",
        borderRadius: 999,
      } as React.CSSProperties,
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3,1fr)",
        gap: 16,
        marginBottom: 26,
      }}
    >
      {stats.map((s) => (
        <div key={s.label} style={card}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <span style={{ fontSize: 13, color: "var(--text-2)", fontWeight: 500 }}>{s.label}</span>
            <span style={s.tagStyle}>{s.tag}</span>
          </div>
          <div
            style={{
              fontSize: 27,
              fontWeight: 700,
              letterSpacing: "-.02em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {s.value}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--text-3)", marginTop: 4 }}>{s.sub}</div>
        </div>
      ))}
    </div>
  );
}
