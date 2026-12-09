export function CrystalBallIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="10" r="7" />
      <path d="M9 8.5c.8-1 2-1.5 3.5-1.5" />
      <path d="M7.5 17h9" />
      <path d="M6 20h12" />
      <path d="M8 17l-1 3" />
      <path d="M16 17l1 3" />
    </svg>
  );
}
