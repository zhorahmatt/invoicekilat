import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/server";

const PALETTE = ["#0e9f6e", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#14b8a6"];

interface SubIn {
  desc: string;
  qty: number;
  rate: number;
}
interface ItemIn extends SubIn {
  subs?: SubIn[];
}

const hasContent = (it: SubIn) => Boolean(it.desc?.trim()) || Number(it.rate);

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function POST(req: Request) {
  const supabase = getAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const {
    number: customNumber = "",
    clientName = "",
    clientEmail = "",
    currency = "IDR",
    includePpn = false,
    notes = "",
    status = "draft",
    senderName = "",
    senderEmail = "",
    senderAddress = "",
    items = [],
  } = body as {
    number: string;
    clientName: string;
    clientEmail: string;
    currency: string;
    includePpn: boolean;
    notes: string;
    status: string;
    senderName: string;
    senderEmail: string;
    senderAddress: string;
    items: ItemIn[];
  };

  if (!clientName.trim()) {
    return NextResponse.json({ error: "Client name required" }, { status: 400 });
  }

  // Reuse a client by email when possible, otherwise create one.
  let clientId: string | null = null;
  if (clientEmail.trim()) {
    const { data: existing } = await supabase
      .from("clients")
      .select("id")
      .eq("email", clientEmail.trim())
      .maybeSingle();
    clientId = existing?.id ?? null;
  }
  if (!clientId) {
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const { data: client, error: cErr } = await supabase
      .from("clients")
      .insert({
        name: clientName.trim(),
        email: clientEmail.trim() || null,
        initials: initialsOf(clientName),
        color,
      })
      .select("id")
      .single();
    if (cErr || !client) {
      return NextResponse.json({ error: cErr?.message ?? "Client insert failed" }, { status: 500 });
    }
    clientId = client.id;
  }

  // Use the custom number if provided (must be unique), else auto-generate INV-YYYY-NNN.
  let number: string;
  const trimmedCustom = customNumber.trim();
  if (trimmedCustom) {
    const { data: dupe } = await supabase
      .from("invoices")
      .select("id")
      .eq("number", trimmedCustom)
      .maybeSingle();
    if (dupe) {
      return NextResponse.json(
        { error: `Invoice number "${trimmedCustom}" already exists` },
        { status: 409 },
      );
    }
    number = trimmedCustom;
  } else {
    const year = new Date().getFullYear();
    const { data: last } = await supabase
      .from("invoices")
      .select("number")
      .ilike("number", `INV-${year}-%`)
      .order("number", { ascending: false })
      .limit(1)
      .maybeSingle();
    const lastSeq = last?.number ? parseInt(last.number.split("-")[2], 10) : 0;
    number = `INV-${year}-${String(lastSeq + 1).padStart(3, "0")}`;
  }

  const now = new Date();
  const due = new Date(now);
  due.setDate(due.getDate() + 14);

  const { data: invoice, error: iErr } = await supabase
    .from("invoices")
    .insert({
      number,
      client_id: clientId,
      currency,
      status: status === "sent" ? "sent" : "draft",
      issue_date: isoDate(now),
      due_date: isoDate(due),
      include_ppn: !!includePpn,
      notes: notes || null,
      sender_name: senderName.trim() || null,
      sender_email: senderEmail.trim() || null,
      sender_address: senderAddress.trim() || null,
    })
    .select("id, number")
    .single();
  if (iErr || !invoice) {
    if (iErr?.code === "23505") {
      return NextResponse.json({ error: `Invoice number "${number}" already exists` }, { status: 409 });
    }
    return NextResponse.json({ error: iErr?.message ?? "Invoice insert failed" }, { status: 500 });
  }

  // Insert top-level lines first to get their ids, then their sub-items.
  const parents = (items || []).filter(hasContent);
  let pos = 0;
  for (const parent of parents) {
    const { data: row, error: pErr } = await supabase
      .from("invoice_items")
      .insert({
        invoice_id: invoice.id,
        description: parent.desc?.trim() || "",
        qty: Number(parent.qty) || 0,
        rate: Number(parent.rate) || 0,
        position: pos++,
        parent_id: null,
      })
      .select("id")
      .single();
    if (pErr || !row) {
      return NextResponse.json({ error: pErr?.message ?? "Item insert failed" }, { status: 500 });
    }
    const subs = (parent.subs || []).filter(hasContent).map((s) => ({
      invoice_id: invoice.id,
      description: s.desc?.trim() || "",
      qty: Number(s.qty) || 0,
      rate: Number(s.rate) || 0,
      position: pos++,
      parent_id: row.id,
    }));
    if (subs.length) {
      const { error: sErr } = await supabase.from("invoice_items").insert(subs);
      if (sErr) return NextResponse.json({ error: sErr.message }, { status: 500 });
    }
  }

  return NextResponse.json({ number: invoice.number }, { status: 201 });
}
