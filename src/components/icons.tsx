// Iconos personalizados que no existen en lucide-react, dibujados con el mismo
// trazo (stroke 2, redondeado) para integrarse con el set. Sin hooks → válidos
// tanto en Server como en Client Components.

export function CowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3 5c2 0 3 1 3 3" />
      <path d="M21 5c-2 0-3 1-3 3" />
      <path d="M6 8c0 5 2 9 6 9s6-4 6-9" />
      <path d="M9 17v2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-2" />
      <circle cx="9.5" cy="11" r="1" />
      <circle cx="14.5" cy="11" r="1" />
      <path d="M9 14.5c1 .8 5 .8 6 0" />
    </svg>
  );
}
