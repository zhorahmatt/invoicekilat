import type { Invoice, Status } from "@/lib/invoice";

const chipBase: React.CSSProperties = {
  padding: "7px 13px",
  borderRadius: 9,
  fontSize: 13,
  fontWeight: 500,
  border: "1px solid var(--border)",
  transition: "all .12s",
};
const chipOn: React.CSSProperties = {
  ...chipBase,
  background: "var(--text)",
  color: "var(--bg)",
  borderColor: "var(--text)",
};
const chipOff: React.CSSProperties = { ...chipBase, background: "var(--surface)", color: "var(--text-2)" };

const DEFS: [string, string][] = [
  ["all", "All"],
  ["sent", "Sent"],
  ["paid", "Paid"],
  ["overdue", "Overdue"],
  ["draft", "Draft"],
];

export default function FilterChips({
  invoices,
  filter,
  onSelect,
}: {
  invoices: Invoice[];
  filter: string;
  onSelect: (f: string) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
      {DEFS.map(([key, label]) => {
        const count =
          key === "all" ? invoices.length : invoices.filter((i) => i.status === (key as Status)).length;
        return (
          <button key={key} onClick={() => onSelect(key)} style={filter === key ? chipOn : chipOff}>
            {label} <span style={{ opacity: 0.6, fontVariantNumeric: "tabular-nums" }}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}
