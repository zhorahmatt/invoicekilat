"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type BusinessProfile } from "@/lib/invoice";
import BrandIcon from "./BrandIcon";

const input: React.CSSProperties = {
  width: "100%",
  padding: "11px 13px",
  border: "1px solid var(--border)",
  borderRadius: 10,
  background: "var(--inset)",
  fontSize: 14,
};
const fieldLabel: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--text-2)",
  marginBottom: 6,
  display: "block",
};

export default function ProfileForm({ profile }: { profile: BusinessProfile }) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [address, setAddress] = useState(profile.address);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (saving) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, address }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || "Failed to save");
        return;
      }
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: 24,
        boxShadow: "var(--shadow-sm)",
        maxWidth: 520,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 11,
            background: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--accent-fg)",
            fontWeight: 800,
            fontSize: 20,
          }}
        >
          <BrandIcon size={24} />
        </div>
        <div style={{ fontSize: 13, color: "var(--text-3)" }}>
          The avatar uses the first letter of your business name.
        </div>
      </div>

      <label style={fieldLabel}>Business name</label>
      <input className="ffocus" value={name} onChange={(e) => setName(e.target.value)} style={{ ...input, marginBottom: 16 }} />

      <label style={fieldLabel}>Email</label>
      <input
        className="ffocus"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="hello@yourbiz.com"
        style={{ ...input, marginBottom: 16 }}
      />

      <label style={fieldLabel}>Address / location</label>
      <input
        className="ffocus"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Jakarta"
        style={{ ...input, marginBottom: 22 }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button
          onClick={save}
          disabled={saving}
          className="hbright"
          style={{
            padding: "11px 20px",
            border: "none",
            borderRadius: 11,
            background: "var(--accent)",
            color: "var(--accent-fg)",
            fontWeight: 600,
            fontSize: 14,
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? "Saving…" : "Save profile"}
        </button>
        {saved && <span style={{ fontSize: 13, color: "var(--paid-fg)", fontWeight: 600 }}>Saved ✓</span>}
      </div>
    </div>
  );
}
