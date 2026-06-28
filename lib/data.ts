import { getAdminClient } from "./supabase/server";
import {
  toInvoice,
  DEFAULT_PROFILE,
  type BusinessProfile,
  type DbInvoice,
  type Invoice,
} from "./invoice";

const SELECT =
  "id, number, currency, status, issue_date, due_date, include_ppn, notes, " +
  "sender_name, sender_email, sender_address, " +
  "clients ( name, email, initials, color ), " +
  "invoice_items ( id, description, qty, rate, position, parent_id )";

export async function getProfile(): Promise<BusinessProfile> {
  const supabase = getAdminClient();
  if (!supabase) return DEFAULT_PROFILE;
  const { data } = await supabase
    .from("business_profile")
    .select("name, email, address")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!data) return DEFAULT_PROFILE;
  return {
    name: data.name ?? DEFAULT_PROFILE.name,
    email: data.email ?? "",
    address: data.address ?? "",
  };
}

export async function getInvoices(): Promise<Invoice[]> {
  const supabase = getAdminClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("invoices")
    .select(SELECT)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return (data as unknown as DbInvoice[]).map((d) => toInvoice(d));
}

export async function getInvoice(number: string): Promise<Invoice | null> {
  const supabase = getAdminClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("invoices")
    .select(SELECT)
    .eq("number", number)
    .maybeSingle();
  if (error || !data) return null;
  const profile = await getProfile();
  return toInvoice(data as unknown as DbInvoice, profile);
}
