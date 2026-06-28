/** Invoice Kilat brand mark — a thunder/lightning bolt. Inherits color via currentColor. */
export default function BrandIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      aria-hidden="true"
    >
      <path d="M13 2L3 14h7l-1 8 11-13h-8l1-7z" />
    </svg>
  );
}
