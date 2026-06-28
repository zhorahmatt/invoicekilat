import CreateView from "@/components/CreateView";
import { getProfile } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function NewInvoicePage() {
  const profile = await getProfile();
  return <CreateView profile={profile} />;
}
