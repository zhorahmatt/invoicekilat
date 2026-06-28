import { logoStyle } from "@/lib/invoice";

export default function ClientLogo({
  color,
  initials,
  size = 34,
}: {
  color: string;
  initials: string;
  size?: number;
}) {
  return <div style={logoStyle(color, size)}>{initials}</div>;
}
