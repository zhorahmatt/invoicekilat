import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/server";
import { initialsOf, insertItems, type ItemIn } from "@/lib/invoice-write";

const STATUSES = ["draft", "sent", "paid", "overdue"];

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = decodeURIComponent(id);
  const supabase = getAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const {
    number: newNumberRaw = "",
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

  const { data: inv } = await supabase
    .from("invoices")
    .select("id, client_id, status")
    .eq("number", current)
    .maybeSingle();
  if (!inv) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  if (inv.status !== "draft") {
    return NextResponse.json({ error: "Only draft invoices can be edited" }, { status: 409 });
  }

  const newNumber = newNumberRaw.trim() || current;
  if (newNumber !== current) {
    const { data: dupe } = await supabase
      .from("invoices")
      .select("id")
      .eq("number", newNumber)
      .maybeSingle();
    if (dupe) {
      return NextResponse.json({ error: `Invoice number "${newNumber}" already exists` }, { status: 409 });
    }
  }

  // Update the linked client's editable fields.
  if (inv.client_id) {
    await supabase
      .from("clients")
      .update({
        name: clientName.trim(),
        email: clientEmail.trim() || null,
        initials: initialsOf(clientName),
      })
      .eq("id", inv.client_id);
  }

  const { error: uErr } = await supabase
    .from("invoices")
    .update({
      number: newNumber,
      currency,
      status: status === "sent" ? "sent" : "draft",
      include_ppn: !!includePpn,
      notes: notes || null,
      sender_name: senderName.trim() || null,
      sender_email: senderEmail.trim() || null,
      sender_address: senderAddress.trim() || null,
    })
    .eq("id", inv.id);
  if (uErr) {
    if (uErr.code === "23505") {
      return NextResponse.json({ error: `Invoice number "${newNumber}" already exists` }, { status: 409 });
    }
    return NextResponse.json({ error: uErr.message }, { status: 500 });
  }

  // Replace line items.
  await supabase.from("invoice_items").delete().eq("invoice_id", inv.id);
  const itemErr = await insertItems(supabase, inv.id, items);
  if (itemErr) return NextResponse.json({ error: itemErr }, { status: 500 });

  return NextResponse.json({ number: newNumber });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  const status = body?.status;
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const { error } = await supabase
    .from("invoices")
    .update({ status })
    .eq("number", decodeURIComponent(id));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const { error } = await supabase
    .from("invoices")
    .delete()
    .eq("number", decodeURIComponent(id));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
