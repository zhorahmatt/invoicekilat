import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/server";

export async function PATCH(req: Request) {
  const supabase = getAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const address = String(body.address ?? "").trim();
  if (!name) return NextResponse.json({ error: "Business name required" }, { status: 400 });

  // Singleton: update the first row, or insert if none exists yet.
  const { data: existing } = await supabase
    .from("business_profile")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const payload = { name, email: email || null, address: address || null, updated_at: new Date().toISOString() };

  const { error } = existing
    ? await supabase.from("business_profile").update(payload).eq("id", existing.id)
    : await supabase.from("business_profile").insert(payload);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
