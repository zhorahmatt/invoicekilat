"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { fmt, type Currency } from "@/lib/money";
import { computeTotals, type BusinessProfile, type Invoice } from "@/lib/invoice";
import { elementToPdf } from "@/lib/pdf";
import BrandIcon from "./BrandIcon";

interface Sub {
  id: number;
  desc: string;
  qty: number;
  rate: number;
}
interface Line extends Sub {
  subs: Sub[];
}

const card: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 16,
  padding: 22,
  boxShadow: "var(--shadow-sm)",
};
const sectionLabel: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--text-3)",
  letterSpacing: ".05em",
  textTransform: "uppercase",
};
const input: React.CSSProperties = {
  width: "100%",
  padding: "11px 13px",
  border: "1px solid var(--border)",
  borderRadius: 10,
  background: "var(--inset)",
  fontSize: 14,
};

function mapInitialLines(inv: Invoice): { lines: Line[]; next: number } {
  let id = 1;
  const lines = inv.rows.map((r) => ({
    id: id++,
    desc: r.desc,
    qty: r.qty,
    rate: r.rate,
    subs: r.subs.map((s) => ({ id: id++, desc: s.desc, qty: s.qty, rate: s.rate })),
  }));
  return { lines, next: id };
}

const DEFAULT_LINES: Line[] = [
  {
    id: 1,
    desc: "Marketing website — UI/UX design",
    qty: 1,
    rate: 7500000,
    subs: [
      { id: 101, desc: "Wireframes & user flows", qty: 1, rate: 2000000 },
      { id: 102, desc: "Hi-fi mockups", qty: 1, rate: 3500000 },
    ],
  },
  { id: 2, desc: "Frontend development (Next.js)", qty: 1, rate: 11000000, subs: [] },
  { id: 3, desc: "Design system & components", qty: 1, rate: 4000000, subs: [] },
];

export default function CreateView({
  profile,
  initial,
}: {
  profile: BusinessProfile;
  initial?: Invoice;
}) {
  const router = useRouter();
  const isEdit = !!initial;
  const editNumber = initial?.number ?? "";
  const initMapped = initial ? mapInitialLines(initial) : null;

  const [number, setNumber] = useState(initial?.number ?? "");
  const [senderName, setSenderName] = useState(initial?.sender.name ?? profile.name);
  const [senderEmail, setSenderEmail] = useState(initial?.sender.email ?? profile.email);
  const [senderAddress, setSenderAddress] = useState(initial?.sender.address ?? profile.address);
  const [clientName, setClientName] = useState(initial?.client ?? "Aurora Studio");
  const [clientEmail, setClientEmail] = useState(initial?.email ?? "finance@aurora.studio");
  const [docCurrency, setDocCurrency] = useState<Currency>(initial?.currency ?? "IDR");
  const [includePPN, setIncludePPN] = useState(initial?.ppn ?? true);
  const [notes, setNotes] = useState(
    initial?.notes ?? "Pembayaran via transfer BCA 5271-xxxx a.n. Invoice Kilat. Terima kasih!",
  );
  const [lineItems, setLineItems] = useState<Line[]>(initMapped?.lines ?? DEFAULT_LINES);
  const [nextId, setNextId] = useState(initMapped?.next ?? 200);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  async function download() {
    if (!previewRef.current || downloading) return;
    setDownloading(true);
    try {
      const base = (number.trim() || clientName.trim() || "invoice").replace(/\s+/g, "-").toLowerCase();
      await elementToPdf(previewRef.current, `${base}.pdf`);
    } catch {
      alert("Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  }

  function genId() {
    const id = nextId;
    setNextId((n) => n + 1);
    return id;
  }

  function addLine() {
    setLineItems((l) => [...l, { id: genId(), desc: "", qty: 1, rate: 0, subs: [] }]);
  }
  function removeLine(id: number) {
    setLineItems((l) => (l.length > 1 ? l.filter((x) => x.id !== id) : l));
  }
  function updateLine(id: number, field: "desc" | "qty" | "rate", value: string) {
    setLineItems((l) =>
      l.map((x) =>
        x.id === id ? { ...x, [field]: field === "desc" ? value : Number(value) || 0 } : x,
      ),
    );
  }
  function addSub(parentId: number) {
    const sid = genId();
    setLineItems((l) =>
      l.map((x) =>
        x.id === parentId
          ? { ...x, subs: [...x.subs, { id: sid, desc: "", qty: 1, rate: 0 }] }
          : x,
      ),
    );
  }
  function removeSub(parentId: number, subId: number) {
    setLineItems((l) =>
      l.map((x) => (x.id === parentId ? { ...x, subs: x.subs.filter((s) => s.id !== subId) } : x)),
    );
  }
  function updateSub(parentId: number, subId: number, field: "desc" | "qty" | "rate", value: string) {
    setLineItems((l) =>
      l.map((x) =>
        x.id === parentId
          ? {
              ...x,
              subs: x.subs.map((s) =>
                s.id === subId ? { ...s, [field]: field === "desc" ? value : Number(value) || 0 } : s,
              ),
            }
          : x,
      ),
    );
  }

  const cur = docCurrency;
  const flat = useMemo(
    () => lineItems.flatMap((l) => [{ qty: l.qty, rate: l.rate }, ...l.subs.map((s) => ({ qty: s.qty, rate: s.rate }))]),
    [lineItems],
  );
  const { subtotal, ppnAmt, total } = useMemo(
    () => computeTotals(flat, includePPN),
    [flat, includePPN],
  );

  async function submit(status: "draft" | "sent") {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch(
        isEdit ? `/api/invoices/${encodeURIComponent(editNumber)}` : "/api/invoices",
        {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          number,
          currency: docCurrency,
          includePpn: includePPN,
          notes,
          status,
          senderName,
          senderEmail,
          senderAddress,
          items: lineItems.map((l) => ({
            desc: l.desc,
            qty: l.qty,
            rate: l.rate,
            subs: l.subs.map((s) => ({ desc: s.desc, qty: s.qty, rate: s.rate })),
          })),
        }),
      },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || "Failed to save invoice");
        return;
      }
      router.push(`/invoices/${encodeURIComponent(data.number)}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="scIn"
      style={{
        padding: "30px 34px 60px",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,0.92fr)",
        gap: 28,
        alignItems: "start",
      }}
    >
      {/* form */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ ...sectionLabel, marginBottom: 4 }}>Invoice number</div>
              <div style={{ fontSize: 11, color: "var(--text-3)" }}>Leave blank to auto-generate</div>
            </div>
            <input
              className="ffocus"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="INV-2026-…"
              style={{
                ...input,
                width: 200,
                fontFamily: "var(--font-mono)",
                fontSize: 13,
                fontWeight: 600,
                textAlign: "right",
              }}
            />
          </div>
        </div>

        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={sectionLabel}>Bill from</div>
            <span style={{ fontSize: 11, color: "var(--text-3)" }}>Default from your profile</span>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 13,
                background: "var(--accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-fg)",
                fontWeight: 800,
                fontSize: 26,
                flexShrink: 0,
              }}
            >
              <BrandIcon size={30} />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                className="ffocus"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your business name"
                style={{ ...input, fontWeight: 600 }}
              />
              <input
                className="ffocus"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="hello@yourbiz.com"
                style={{ ...input, fontSize: 13 }}
              />
              <input
                className="ffocus"
                value={senderAddress}
                onChange={(e) => setSenderAddress(e.target.value)}
                placeholder="City / address"
                style={{ ...input, fontSize: 13 }}
              />
            </div>
          </div>
        </div>

        <div style={card}>
          <div style={{ ...sectionLabel, marginBottom: 16 }}>Bill to</div>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 13,
                  border: "1.5px dashed var(--border-strong)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-3)",
                  background: "var(--inset)",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.6" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              </div>
              <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 5 }}>Client logo</div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                className="ffocus"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client name"
                style={{ ...input, fontWeight: 600 }}
              />
              <input
                className="ffocus"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="billing@client.com"
                style={{ ...input, fontSize: 13 }}
              />
            </div>
          </div>
        </div>

        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={sectionLabel}>Line items</div>
            <select
              value={docCurrency}
              onChange={(e) => setDocCurrency(e.target.value as Currency)}
              style={{
                padding: "7px 10px",
                border: "1px solid var(--border)",
                borderRadius: 9,
                background: "var(--inset)",
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <option value="IDR">IDR — Rupiah</option>
              <option value="USD">USD — Dollar</option>
              <option value="EUR">EUR — Euro</option>
            </select>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 56px 110px 110px 28px",
              gap: 10,
              padding: "0 2px 8px",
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
            <span />
          </div>

          {lineItems.map((r) => (
            <div key={r.id} style={{ marginBottom: 10 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 56px 110px 110px 28px",
                  gap: 10,
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <input
                  className="ffocus"
                  value={r.desc}
                  onChange={(e) => updateLine(r.id, "desc", e.target.value)}
                  placeholder="Item description"
                  style={{ ...input, padding: "9px 11px", fontSize: 13 }}
                />
                <input
                  className="ffocus"
                  type="number"
                  value={r.qty}
                  onChange={(e) => updateLine(r.id, "qty", e.target.value)}
                  style={{ ...input, padding: "9px 6px", fontSize: 13, textAlign: "center", fontVariantNumeric: "tabular-nums" }}
                />
                <input
                  className="ffocus"
                  type="number"
                  value={r.rate}
                  onChange={(e) => updateLine(r.id, "rate", e.target.value)}
                  style={{ ...input, padding: "9px 11px", fontSize: 13, textAlign: "right", fontVariantNumeric: "tabular-nums" }}
                />
                <span style={{ textAlign: "right", fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(r.qty * r.rate, cur)}
                </span>
                <button
                  onClick={() => removeLine(r.id)}
                  className="hremove"
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "var(--text-3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 4,
                    borderRadius: 6,
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* sub-items */}
              <div style={{ paddingLeft: 16, borderLeft: "2px solid var(--border)", marginLeft: 4 }}>
                {r.subs.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 56px 110px 110px 28px",
                      gap: 10,
                      alignItems: "center",
                      marginBottom: 6,
                    }}
                  >
                    <input
                      className="ffocus"
                      value={s.desc}
                      onChange={(e) => updateSub(r.id, s.id, "desc", e.target.value)}
                      placeholder="Sub-item description"
                      style={{ ...input, padding: "8px 11px", fontSize: 12.5 }}
                    />
                    <input
                      className="ffocus"
                      type="number"
                      value={s.qty}
                      onChange={(e) => updateSub(r.id, s.id, "qty", e.target.value)}
                      style={{ ...input, padding: "8px 6px", fontSize: 12.5, textAlign: "center", fontVariantNumeric: "tabular-nums" }}
                    />
                    <input
                      className="ffocus"
                      type="number"
                      value={s.rate}
                      onChange={(e) => updateSub(r.id, s.id, "rate", e.target.value)}
                      style={{ ...input, padding: "8px 11px", fontSize: 12.5, textAlign: "right", fontVariantNumeric: "tabular-nums" }}
                    />
                    <span style={{ textAlign: "right", fontSize: 12.5, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                      {fmt(s.qty * s.rate, cur)}
                    </span>
                    <button
                      onClick={() => removeSub(r.id, s.id)}
                      className="hremove"
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "var(--text-3)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 4,
                        borderRadius: 6,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addSub(r.id)}
                  className="haddline"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 2,
                    marginBottom: 4,
                    padding: "6px 10px",
                    border: "none",
                    borderRadius: 8,
                    background: "transparent",
                    color: "var(--text-3)",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Add sub-item
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={addLine}
            className="haddline"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              marginTop: 6,
              padding: "9px 12px",
              border: "1px dashed var(--border-strong)",
              borderRadius: 10,
              background: "transparent",
              color: "var(--text-2)",
              fontSize: 13,
              fontWeight: 500,
              width: "100%",
              justifyContent: "center",
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add line item
          </button>
        </div>

        <div style={card}>
          <div style={{ ...sectionLabel, marginBottom: 14 }}>Tax &amp; notes</div>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              padding: "11px 14px",
              border: "1px solid var(--border)",
              borderRadius: 11,
              background: "var(--inset)",
              marginBottom: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>PPN 11%</div>
              <div style={{ fontSize: 12, color: "var(--text-3)" }}>Indonesian value-added tax</div>
            </div>
            <button
              onClick={() => setIncludePPN((v) => !v)}
              style={{
                width: 42,
                height: 24,
                borderRadius: 999,
                border: "none",
                background: includePPN ? "var(--accent)" : "var(--border-strong)",
                position: "relative",
                transition: "background .2s",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 3,
                  left: includePPN ? 21 : 3,
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: "#fff",
                  transition: "left .2s",
                }}
              />
            </button>
          </label>
          <textarea
            className="ffocus"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Payment terms / thank-you note…"
            rows={2}
            style={{ ...input, fontSize: 13, resize: "vertical" }}
          />
        </div>
      </div>

      {/* live preview */}
      <div style={{ position: "sticky", top: 96 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--text-3)",
            letterSpacing: ".05em",
            textTransform: "uppercase",
            marginBottom: 10,
            display: "flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)" }} /> Live preview
        </div>
        <div
          ref={previewRef}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 16,
            padding: 30,
            boxShadow: "var(--shadow)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 26 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--accent-fg)",
                  fontWeight: 800,
                }}
              >
                  <BrandIcon size={20} />
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontWeight: 700 }}>{senderName || "Your business"}</div>
                <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                  {[senderAddress, senderEmail].filter(Boolean).join(" · ") || "hello@yourbiz.com"}
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: ".02em" }}>INVOICE</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-3)" }}>{number.trim() || "Draft"}</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24, fontSize: 13 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 4 }}>
                Billed to
              </div>
              <div style={{ fontWeight: 600 }}>{clientName || "Client name"}</div>
              <div style={{ color: "var(--text-2)" }}>{clientEmail || "billing@client.com"}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 4 }}>
                Due date
              </div>
              <div style={{ fontWeight: 600 }}>14 days</div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--border)" }}>
            {lineItems.map((r) => (
              <div key={r.id} style={{ borderBottom: "1px solid var(--border)", padding: "11px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {r.desc || "Item description"}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--text-3)", fontVariantNumeric: "tabular-nums" }}>
                      {r.qty} × {fmt(r.rate, cur)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                    {fmt(r.qty * r.rate, cur)}
                  </div>
                </div>
                {r.subs.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      fontSize: 12,
                      color: "var(--text-2)",
                      marginTop: 6,
                      paddingLeft: 14,
                    }}
                  >
                    <div style={{ minWidth: 0, display: "flex", alignItems: "center", gap: 7 }}>
                      <span style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--text-3)", flexShrink: 0 }} />
                      <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {s.desc || "Sub-item"}
                      </span>
                    </div>
                    <div style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                      {fmt(s.qty * s.rate, cur)}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}>
              <span>Subtotal</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(subtotal, cur)}</span>
            </div>
            {includePPN && (
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}>
                <span>PPN (11%)</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(ppnAmt, cur)}</span>
              </div>
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingTop: 12,
                marginTop: 4,
                borderTop: "1.5px solid var(--text)",
              }}
            >
              <span style={{ fontWeight: 600 }}>Total due</span>
              <span style={{ fontSize: 20, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: "var(--accent-strong)" }}>
                {fmt(total, cur)}
              </span>
            </div>
          </div>

          {notes.trim() && (
            <div style={{ marginTop: 22, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-3)",
                  textTransform: "uppercase",
                  letterSpacing: ".04em",
                  marginBottom: 6,
                }}
              >
                Notes
              </div>
              <div style={{ fontSize: 12.5, color: "var(--text-2)", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
                {notes}
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: 26,
              paddingTop: 14,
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

        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button
            onClick={() => submit("sent")}
            disabled={saving}
            className="hbright"
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: 12,
              border: "none",
              borderRadius: 11,
              background: "var(--accent)",
              color: "var(--accent-fg)",
              fontWeight: 600,
              fontSize: 14,
              opacity: saving ? 0.6 : 1,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
            </svg>
            {saving ? "Saving…" : "Send invoice"}
          </button>
          <button
            onClick={download}
            disabled={downloading}
            className="hsurf2"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "12px 16px",
              border: "1px solid var(--border)",
              borderRadius: 11,
              background: "var(--surface)",
              fontWeight: 600,
              fontSize: 14,
              opacity: downloading ? 0.6 : 1,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            {downloading ? "…" : "Download"}
          </button>
          <button
            onClick={() => submit("draft")}
            disabled={saving}
            className="hsurf2"
            style={{
              padding: "12px 16px",
              border: "1px solid var(--border)",
              borderRadius: 11,
              background: "var(--surface)",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {isEdit ? "Save changes" : "Save draft"}
          </button>
        </div>
      </div>
    </section>
  );
}
