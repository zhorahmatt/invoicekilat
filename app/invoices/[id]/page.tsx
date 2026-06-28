import Link from "next/link";
import { notFound } from "next/navigation";
import { getInvoice } from "@/lib/data";
import { fmt } from "@/lib/money";
import BrandIcon from "@/components/BrandIcon";
import ClientLogo from "@/components/ClientLogo";
import StatusBadge from "@/components/StatusBadge";
import InvoiceActions from "@/components/InvoiceActions";

export const dynamic = "force-dynamic";

const metaLabel: React.CSSProperties = {
  fontSize: 11,
  color: "var(--text-3)",
  textTransform: "uppercase",
  letterSpacing: ".04em",
  marginBottom: 7,
};
const card: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 16,
  padding: 20,
  boxShadow: "var(--shadow-sm)",
};

export default async function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sel = await getInvoice(decodeURIComponent(id));
  if (!sel) notFound();

  const timeline = [
    { label: "Invoice created", when: sel.issued, color: "var(--text-3)" },
    { label: "Sent to " + sel.client, when: sel.issued + " · 09:24", color: "var(--accent)" },
    {
      label:
        sel.status === "paid"
          ? "Payment received"
          : sel.status === "overdue"
            ? "Past due date"
            : "Viewed by client",
      when: sel.due,
      color:
        sel.status === "overdue"
          ? "var(--overdue-fg)"
          : sel.status === "paid"
            ? "var(--paid-fg)"
            : "var(--sent-fg)",
    },
  ];

  return (
    <section className="scIn" style={{ padding: "30px 34px 60px" }}>
      <Link
        href="/"
        className="htext"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          width: "fit-content",
          color: "var(--text-2)",
          fontSize: 13,
          fontWeight: 500,
          marginBottom: 18,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back to invoices
      </Link>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 22,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 23, fontWeight: 700, fontFamily: "var(--font-mono)", letterSpacing: "-.01em" }}>
            {sel.number}
          </h2>
          <StatusBadge status={sel.status} />
        </div>
        <InvoiceActions number={sel.number} status={sel.status} place="header" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 24, alignItems: "start" }}>
        {/* document */}
        <div
          id="invoice-document"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 16,
            padding: 36,
            boxShadow: "var(--shadow)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 30 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--accent-fg)",
                  fontWeight: 800,
                  fontSize: 18,
                }}
              >
                <BrandIcon size={22} />
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{sel.sender.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-3)" }}>
                  {[sel.sender.address, sel.sender.email].filter(Boolean).join(" · ")}
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: ".03em" }}>INVOICE</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-3)" }}>{sel.number}</div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 20,
              marginBottom: 28,
              paddingBottom: 24,
              borderBottom: "1px solid var(--border)",
              fontSize: 13,
            }}
          >
            <div>
              <div style={metaLabel}>Billed to</div>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <ClientLogo color={sel.color} initials={sel.initials} size={30} />
                <div style={{ fontWeight: 600 }}>{sel.client}</div>
              </div>
            </div>
            <div>
              <div style={metaLabel}>Issued</div>
              <div style={{ fontWeight: 600 }}>{sel.issued}</div>
            </div>
            <div>
              <div style={metaLabel}>Due</div>
              <div style={{ fontWeight: 600 }}>{sel.due}</div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 50px 120px 120px",
              gap: 12,
              paddingBottom: 10,
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-3)",
              letterSpacing: ".04em",
              textTransform: "uppercase",
            }}
          >
            <span>Description</span>
            <span style={{ textAlign: "center" }}>Qty</span>
            <span style={{ textAlign: "right" }}>Rate</span>
            <span style={{ textAlign: "right" }}>Amount</span>
          </div>

          {sel.rows.map((r, idx) => (
            <div key={idx} style={{ borderTop: "1px solid var(--border)" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 50px 120px 120px",
                  gap: 12,
                  padding: r.subs.length ? "13px 0 8px" : "13px 0",
                  fontSize: 13.5,
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 500 }}>{r.desc}</span>
                <span style={{ textAlign: "center", color: "var(--text-2)", fontVariantNumeric: "tabular-nums" }}>{r.qty}</span>
                <span style={{ textAlign: "right", color: "var(--text-2)", fontVariantNumeric: "tabular-nums" }}>
                  {fmt(r.rate, sel.currency)}
                </span>
                <span style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(r.qty * r.rate, sel.currency)}
                </span>
              </div>
              {r.subs.map((s, sIdx) => (
                <div
                  key={sIdx}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 50px 120px 120px",
                    gap: 12,
                    padding: "6px 0",
                    fontSize: 12.5,
                    alignItems: "center",
                    color: "var(--text-2)",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 14 }}>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--text-3)", flexShrink: 0 }} />
                    {s.desc}
                  </span>
                  <span style={{ textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{s.qty}</span>
                  <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(s.rate, sel.currency)}</span>
                  <span style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                    {fmt(s.qty * s.rate, sel.currency)}
                  </span>
                </div>
              ))}
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
            <div style={{ width: 260, display: "flex", flexDirection: "column", gap: 9, fontSize: 13.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}>
                <span>Subtotal</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(sel.subtotal, sel.currency)}</span>
              </div>
              {sel.ppn && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}>
                  <span>PPN (11%)</span>
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(sel.ppnAmt, sel.currency)}</span>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 11,
                  borderTop: "1.5px solid var(--text)",
                }}
              >
                <span style={{ fontWeight: 600 }}>Total</span>
                <span style={{ fontSize: 19, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: "var(--accent-strong)" }}>
                  {fmt(sel.amount, sel.currency)}
                </span>
              </div>
            </div>
          </div>

          {sel.notes.trim() && (
            <div style={{ marginTop: 26, paddingTop: 18, borderTop: "1px solid var(--border)" }}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-3)",
                  textTransform: "uppercase",
                  letterSpacing: ".04em",
                  marginBottom: 7,
                }}
              >
                Notes
              </div>
              <div style={{ fontSize: 13, color: "var(--text-2)", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
                {sel.notes}
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: 30,
              paddingTop: 16,
              borderTop: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              fontSize: 11,
              color: "var(--text-3)",
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 4,
                background: "var(--accent)",
                color: "var(--accent-fg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 9,
              }}
            >
              <BrandIcon size={9} />
            </span>
            Generated with Invoice Kilat
          </div>
        </div>

        {/* side */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={card}>
            <div style={{ fontSize: 12, color: "var(--text-2)", marginBottom: 5 }}>Amount due</div>
            <div style={{ fontSize: 25, fontWeight: 700, fontVariantNumeric: "tabular-nums", letterSpacing: "-.02em" }}>
              {fmt(sel.amount, sel.currency)}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--text-3)", marginTop: 3, marginBottom: 16 }}>Due {sel.due}</div>
            <InvoiceActions number={sel.number} status={sel.status} place="side" />
          </div>

          <div style={card}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--text-3)",
                letterSpacing: ".05em",
                textTransform: "uppercase",
                marginBottom: 16,
              }}
            >
              Activity
            </div>
            {timeline.map((t, idx) => (
              <div key={idx} style={{ display: "flex", gap: 12, paddingBottom: 16, position: "relative" }}>
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    background: t.color,
                    marginTop: 4,
                    flexShrink: 0,
                    boxShadow: "0 0 0 3px var(--surface)",
                  }}
                />
                <div style={{ lineHeight: 1.3 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{t.label}</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-3)" }}>{t.when}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
