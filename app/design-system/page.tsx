import StatusBadge from "@/components/StatusBadge";
import type { Status } from "@/lib/invoice";

const sectionLabel: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: "var(--text-3)",
  letterSpacing: ".06em",
  textTransform: "uppercase",
  marginBottom: 14,
};
const mono: React.CSSProperties = { fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-3)" };

const swatches = [
  { label: "Accent", token: "--accent", css: "var(--accent)" },
  { label: "Surface", token: "--surface", css: "var(--surface)" },
  { label: "Background", token: "--bg", css: "var(--bg)" },
  { label: "Text", token: "--text", css: "var(--text)" },
];
const statusSwatches = [
  { label: "Paid", token: "--paid", css: "var(--paid-fg)" },
  { label: "Sent", token: "--sent", css: "var(--sent-fg)" },
  { label: "Overdue", token: "--overdue", css: "var(--overdue-fg)" },
  { label: "Draft", token: "--draft", css: "var(--draft-fg)" },
];
const typeScale = [
  { sample: "Invoice paid", meta: "40 / Bold", style: { fontSize: 40, fontWeight: 700, letterSpacing: "-.025em" } },
  { sample: "Section heading", meta: "21 / Bold", style: { fontSize: 21, fontWeight: 700, letterSpacing: "-.02em" } },
  { sample: "Body & labels", meta: "14 / Medium", style: { fontSize: 14, fontWeight: 500 } },
  { sample: "Rp 22.500.000", meta: "Tabular nums", style: { fontSize: 18, fontWeight: 600, fontVariantNumeric: "tabular-nums" } },
] as { sample: string; meta: string; style: React.CSSProperties }[];

const card: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 16,
  padding: 22,
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
  alignItems: "center",
  boxShadow: "var(--shadow-sm)",
};

export default function DesignSystemPage() {
  return (
    <section className="scIn" style={{ padding: "30px 34px 70px", maxWidth: 980 }}>
      <p style={{ margin: "0 0 30px", color: "var(--text-2)", fontSize: 15, maxWidth: 560 }}>
        The visual language behind every Invoice Kilat invoice — built around a single money-green accent,
        generous whitespace, and tabular numerics for trustworthy figures.
      </p>

      <div style={sectionLabel}>Color</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 14 }}>
        {swatches.map((c) => (
          <div key={c.token} style={{ border: "1px solid var(--border)", borderRadius: 13, overflow: "hidden", background: "var(--surface)" }}>
            <div style={{ height: 64, background: c.css }} />
            <div style={{ padding: "10px 12px" }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{c.label}</div>
              <div style={mono}>{c.token}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 40 }}>
        {statusSwatches.map((c) => (
          <div key={c.token} style={{ border: "1px solid var(--border)", borderRadius: 13, padding: 14, background: "var(--surface)", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 30, height: 30, borderRadius: 8, background: c.css, flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{c.label}</div>
              <div style={mono}>{c.token}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={sectionLabel}>Typography — Hanken Grotesk</div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "8px 22px", marginBottom: 40, boxShadow: "var(--shadow-sm)" }}>
        {typeScale.map((t) => (
          <div key={t.meta} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 20, padding: "16px 0", borderBottom: "1px solid var(--border)" }}>
            <span style={t.style}>{t.sample}</span>
            <span style={{ ...mono, whiteSpace: "nowrap" }}>{t.meta}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div>
          <div style={sectionLabel}>Buttons</div>
          <div style={card}>
            <button className="hbright" style={{ padding: "10px 16px", border: "none", borderRadius: 10, background: "var(--accent)", color: "var(--accent-fg)", fontWeight: 600, fontSize: 13 }}>
              Primary
            </button>
            <button className="hsurf2" style={{ padding: "10px 16px", border: "1px solid var(--border)", borderRadius: 10, background: "var(--surface)", fontWeight: 600, fontSize: 13 }}>
              Secondary
            </button>
            <button className="hghost" style={{ padding: "10px 16px", border: "none", borderRadius: 10, background: "transparent", color: "var(--text-2)", fontWeight: 600, fontSize: 13 }}>
              Ghost
            </button>
            <button style={{ padding: "10px 16px", border: "none", borderRadius: 10, background: "var(--accent-soft)", color: "var(--accent-strong)", fontWeight: 600, fontSize: 13 }}>
              Soft
            </button>
          </div>
        </div>
        <div>
          <div style={sectionLabel}>Status badges</div>
          <div style={card}>
            {(["paid", "sent", "overdue", "draft"] as Status[]).map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
