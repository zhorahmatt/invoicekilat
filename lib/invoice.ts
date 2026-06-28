import type { Currency } from "./money";

export const PPN_RATE = 0.11;

export type Status = "draft" | "sent" | "paid" | "overdue";

export interface LineItem {
  id: string | number;
  description: string;
  qty: number;
  rate: number;
}

/** Row shape as returned by the Supabase join. */
export interface DbInvoice {
  id: string;
  number: string;
  currency: Currency;
  status: Status;
  issue_date: string | null;
  due_date: string | null;
  include_ppn: boolean;
  notes: string | null;
  sender_name: string | null;
  sender_email: string | null;
  sender_address: string | null;
  clients: {
    name: string;
    email: string | null;
    initials: string;
    color: string;
  } | null;
  invoice_items: {
    id: string;
    description: string;
    qty: number;
    rate: number;
    position: number;
    parent_id: string | null;
  }[];
}

export interface SubRow {
  desc: string;
  qty: number;
  rate: number;
}
export interface Row extends SubRow {
  subs: SubRow[];
}

/** Computed invoice used throughout the UI. */
export interface Invoice {
  id: string;
  number: string;
  client: string;
  email: string;
  initials: string;
  color: string;
  currency: Currency;
  status: Status;
  issued: string;
  due: string;
  ppn: boolean;
  notes: string;
  sender: BusinessProfile;
  rows: Row[];
  subtotal: number;
  ppnAmt: number;
  amount: number;
}

export interface BusinessProfile {
  name: string;
  email: string;
  address: string;
}

export const DEFAULT_PROFILE: BusinessProfile = {
  name: "Invoice Kilat",
  email: "hello@invoicekilat.com",
  address: "Jakarta",
};

/** First character of the business name, used for the text avatar. */
export function senderInitial(name: string): string {
  return (name.trim()[0] || "i").toLowerCase();
}

/** Flatten parent + sub rows for subtotal math (every priced row counts). */
export function flattenRows(rows: Row[]): SubRow[] {
  return rows.flatMap((r) => [{ desc: r.desc, qty: r.qty, rate: r.rate }, ...r.subs]);
}

/** ISO date -> "12 Jun 2026" (matches the .dc display), null -> "—". */
export function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Subtotal / PPN / total math — ported from the .dc invoices getter. */
export function computeTotals(rows: { qty: number; rate: number }[], includePpn: boolean) {
  const subtotal = rows.reduce((s, r) => s + r.qty * r.rate, 0);
  const ppnAmt = includePpn ? subtotal * PPN_RATE : 0;
  return { subtotal, ppnAmt, total: subtotal + ppnAmt };
}

export function toInvoice(db: DbInvoice, fallback: BusinessProfile = DEFAULT_PROFILE): Invoice {
  const sorted = [...db.invoice_items].sort((a, b) => a.position - b.position);
  const subsByParent = new Map<string, SubRow[]>();
  for (const it of sorted) {
    if (!it.parent_id) continue;
    const list = subsByParent.get(it.parent_id) ?? [];
    list.push({ desc: it.description, qty: Number(it.qty), rate: Number(it.rate) });
    subsByParent.set(it.parent_id, list);
  }
  const rows: Row[] = sorted
    .filter((it) => !it.parent_id)
    .map((it) => ({
      desc: it.description,
      qty: Number(it.qty),
      rate: Number(it.rate),
      subs: subsByParent.get(it.id) ?? [],
    }));
  const { subtotal, ppnAmt, total } = computeTotals(flattenRows(rows), db.include_ppn);
  return {
    id: db.id,
    number: db.number,
    client: db.clients?.name ?? "—",
    email: db.clients?.email ?? "",
    initials: db.clients?.initials ?? "?",
    color: db.clients?.color ?? "#76766c",
    currency: db.currency,
    status: db.status,
    issued: fmtDate(db.issue_date),
    due: fmtDate(db.due_date),
    ppn: db.include_ppn,
    notes: db.notes ?? "",
    sender: {
      name: db.sender_name ?? fallback.name,
      email: db.sender_email ?? fallback.email,
      address: db.sender_address ?? fallback.address,
    },
    rows,
    subtotal,
    ppnAmt,
    amount: total,
  };
}

// ---- presentation helpers ported from DCLogic ----
export function statusLabel(s: Status): string {
  return { draft: "Draft", sent: "Sent", paid: "Paid", overdue: "Overdue" }[s] || s;
}

export function badgeStyle(s: Status): React.CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "5px 11px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: ".01em",
    whiteSpace: "nowrap",
    background: `var(--${s}-soft)`,
    color: `var(--${s}-fg)`,
  };
}

export function dotStyle(s: Status): React.CSSProperties {
  return {
    width: 6,
    height: 6,
    borderRadius: "50%",
    flexShrink: 0,
    background: `var(--${s}-fg)`,
  };
}

export function logoStyle(color: string, size = 34): React.CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: size < 32 ? 11 : 12,
    fontWeight: 700,
    color: "#fff",
    flexShrink: 0,
    background: color,
  };
}
