import { getProfile } from "@/lib/data";
import ProfileForm from "@/components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const profile = await getProfile();

  return (
    <section className="scIn" style={{ padding: "30px 34px 60px", maxWidth: 980 }}>
      <p style={{ margin: "0 0 24px", color: "var(--text-2)", fontSize: 15, maxWidth: 560 }}>
        Your business details (&ldquo;bill from&rdquo;). New invoices use this by default — you can
        still override the sender on any individual invoice.
      </p>
      <ProfileForm profile={profile} />
    </section>
  );
}
