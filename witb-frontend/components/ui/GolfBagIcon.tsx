export function GolfBagIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.5 8 8 2.8M12 8V2.5M14.5 8 16 3" />
      <path d="M6.6 2.8H8M11.2 2.5h1.6M16 3h1.4" />
      <rect x="7" y="8" width="10" height="13" rx="2.2" />
      <path d="M7 10.5c-2.6.8-2.6 6.2 0 7" />
      <path d="M10 13.5h4M10 16h4" />
    </svg>
  );
}
