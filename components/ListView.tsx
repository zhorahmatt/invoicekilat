"use client";

import { useMemo, useState } from "react";
import type { Invoice } from "@/lib/invoice";
import FilterChips from "./FilterChips";
import InvoiceTable from "./InvoiceTable";

export default function ListView({ invoices }: { invoices: Invoice[] }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter(
      (i) =>
        (filter === "all" || i.status === filter) &&
        (!q || i.client.toLowerCase().includes(q) || i.number.toLowerCase().includes(q)),
    );
  }, [invoices, filter, search]);

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        <FilterChips invoices={invoices} filter={filter} onSelect={setFilter} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            border: "1px solid var(--border)",
            borderRadius: 10,
            background: "var(--surface)",
            minWidth: 210,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="1.7">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4-4" strokeLinecap="round" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client or number"
            style={{ border: "none", background: "transparent", fontSize: 13, width: "100%" }}
          />
        </div>
      </div>

      <InvoiceTable rows={rows} />
    </>
  );
}
