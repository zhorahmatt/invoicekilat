import { badgeStyle, dotStyle, statusLabel, type Status } from "@/lib/invoice";

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span style={badgeStyle(status)}>
      <span style={dotStyle(status)} />
      {statusLabel(status)}
    </span>
  );
}
