import { notFound, redirect } from "next/navigation";
import { getInvoice, getProfile } from "@/lib/data";
import CreateView from "@/components/CreateView";

export const dynamic = "force-dynamic";

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [invoice, profile] = await Promise.all([
    getInvoice(decodeURIComponent(id)),
    getProfile(),
  ]);
  if (!invoice) notFound();
  // Only drafts are editable.
  if (invoice.status !== "draft") redirect(`/invoices/${encodeURIComponent(invoice.number)}`);

  return <CreateView profile={profile} initial={invoice} />;
}
