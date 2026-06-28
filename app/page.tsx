import { getInvoices } from "@/lib/data";
import { isConfigured } from "@/lib/supabase/server";
import StatCards from "@/components/StatCards";
import ListView from "@/components/ListView";

export const dynamic = "force-dynamic";

export default async function ListPage() {
  const invoices = await getInvoices();

  return (
    <section className="scIn" style={{ padding: "30px 34px 60px" }}>
      {!isConfigured && (
        <div
          style={{
            marginBottom: 20,
            padding: "12px 16px",
            borderRadius: 11,
            border: "1px solid var(--sent-fg)",
            background: "var(--sent-soft)",
            color: "var(--sent-fg)",
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          Supabase is not configured. Copy <code>.env.local.example</code> → <code>.env.local</code>,
          apply <code>supabase/migrations/0001_init.sql</code> + <code>supabase/seed.sql</code>, then
          restart. See README.
        </div>
      )}

      <StatCards invoices={invoices} />
      <ListView invoices={invoices} />
    </section>
  );
}
