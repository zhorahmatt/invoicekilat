import type { SupabaseClient } from "@supabase/supabase-js";

export const PALETTE = ["#0e9f6e", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#14b8a6"];

export interface SubIn {
  desc: string;
  qty: number;
  rate: number;
}
export interface ItemIn extends SubIn {
  subs?: SubIn[];
}

export const hasContent = (it: SubIn) => Boolean(it.desc?.trim()) || Number(it.rate);

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function randomColor() {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)];
}

/**
 * Insert top-level line items (to get their ids) then their sub-items.
 * Returns an error message string, or null on success.
 */
export async function insertItems(
  supabase: SupabaseClient,
  invoiceId: string,
  items: ItemIn[],
): Promise<string | null> {
  const parents = (items || []).filter(hasContent);
  let pos = 0;
  for (const parent of parents) {
    const { data: row, error: pErr } = await supabase
      .from("invoice_items")
      .insert({
        invoice_id: invoiceId,
        description: parent.desc?.trim() || "",
        qty: Number(parent.qty) || 0,
        rate: Number(parent.rate) || 0,
        position: pos++,
        parent_id: null,
      })
      .select("id")
      .single();
    if (pErr || !row) return pErr?.message ?? "Item insert failed";

    const subs = (parent.subs || []).filter(hasContent).map((s) => ({
      invoice_id: invoiceId,
      description: s.desc?.trim() || "",
      qty: Number(s.qty) || 0,
      rate: Number(s.rate) || 0,
      position: pos++,
      parent_id: row.id,
    }));
    if (subs.length) {
      const { error: sErr } = await supabase.from("invoice_items").insert(subs);
      if (sErr) return sErr.message;
    }
  }
  return null;
}
