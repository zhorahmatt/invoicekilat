"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Status } from "@/lib/invoice";
import { elementToPdf } from "@/lib/pdf";

export default function InvoiceActions({
  number,
  status,
  place,
}: {
  number: string;
  status: Status;
  place: "header" | "side";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const paid = status === "paid";

  async function download() {
    if (downloading) return;
    const el = document.getElementById("invoice-document");
    if (!el) return;
    setDownloading(true);
    try {
      await elementToPdf(el as HTMLElement, `${number}.pdf`);
    } catch {
      alert("Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  }

  async function markPaid() {
    if (busy || paid) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/invoices/${encodeURIComponent(number)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "paid" }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        alert(d.error || "Failed to update");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy) return;
    if (!confirm(`Delete invoice ${number}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/invoices/${encodeURIComponent(number)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        alert(d.error || "Failed to delete");
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (place === "header") {
    return (
      <div style={{ display: "flex", gap: 9 }}>
        {status === "draft" && (
          <Link
            href={`/invoices/${encodeURIComponent(number)}/edit`}
            className="hsurf2"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "9px 14px",
              border: "1px solid var(--border)",
              borderRadius: 10,
              background: "var(--surface)",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
            Edit
          </Link>
        )}
        <button
          onClick={remove}
          disabled={busy}
          className="hremove"
          title="Delete invoice"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 14px",
            border: "1px solid var(--border)",
            borderRadius: 10,
            background: "var(--surface)",
            color: "var(--text-2)",
            fontWeight: 600,
            fontSize: 13,
            opacity: busy ? 0.6 : 1,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
          </svg>
          Delete
        </button>
        <button
          onClick={download}
          disabled={downloading}
          className="hsurf2"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 14px",
            border: "1px solid var(--border)",
            borderRadius: 10,
            background: "var(--surface)",
            fontWeight: 600,
            fontSize: 13,
            opacity: downloading ? 0.6 : 1,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          {downloading ? "…" : "Download"}
        </button>
        <button
          onClick={markPaid}
          disabled={busy || paid}
          className="hbright"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 16px",
            border: "none",
            borderRadius: 10,
            background: "var(--accent)",
            color: "var(--accent-fg)",
            fontWeight: 600,
            fontSize: 13,
            opacity: busy || paid ? 0.6 : 1,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          {paid ? "Paid" : "Mark as paid"}
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={markPaid}
        disabled={busy || paid}
        className="hbright"
        style={{
          width: "100%",
          padding: 11,
          border: "none",
          borderRadius: 11,
          background: "var(--accent)",
          color: "var(--accent-fg)",
          fontWeight: 600,
          fontSize: 14,
          opacity: busy || paid ? 0.6 : 1,
        }}
      >
        {paid ? "Payment recorded" : "Record payment"}
      </button>
      <button
        className="hsurf2"
        style={{
          width: "100%",
          padding: 11,
          marginTop: 9,
          border: "1px solid var(--border)",
          borderRadius: 11,
          background: "transparent",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        Send reminder
      </button>
    </>
  );
}
