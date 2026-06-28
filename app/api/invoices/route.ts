import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/server";
import { initialsOf, insertItems, randomColor, type ItemIn } from "@/lib/invoice-write";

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
    const { data: client, error: cErr } = await supabase
      .from("clients")
      .insert({
        name: clientName.trim(),
        email: clientEmail.trim() || null,
        initials: initialsOf(clientName),
        color: randomColor(),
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

  const itemErr = await insertItems(supabase, invoice.id, items);
  if (itemErr) return NextResponse.json({ error: itemErr }, { status: 500 });

  return NextResponse.json({ number: invoice.number }, { status: 201 });
}
