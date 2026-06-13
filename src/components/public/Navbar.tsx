import Link from 'next/link';
import Image from 'next/image';

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/genetica', label: 'Genética' },
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/contacto', label: 'Contacto' },
];

export default function Navbar() {
  const nombre = process.env.NEXT_PUBLIC_RANCHO_NOMBRE || 'Rancho La Esperanza';
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-serif text-xl font-bold text-rancho-carbon">
          <Image src="/logo.svg" alt="" width={36} height={36} priority />
          <span>{nombre}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-foreground/80 hover:text-rancho-pasto transition-colors"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/auth/login"
            className="ml-2 inline-flex items-center rounded-md bg-rancho-pasto px-4 py-2 text-sm font-semibold text-white hover:bg-rancho-pasto/90 transition-colors"
          >
            Acceso interno
          </Link>
        </nav>
        <details className="md:hidden relative">
          <summary className="cursor-pointer list-none rounded-md p-2 hover:bg-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </summary>
          <div className="absolute right-0 mt-2 w-48 rounded-md border border-border bg-background shadow-lg p-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block px-3 py-2 text-sm hover:bg-muted rounded"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/auth/login"
              className="block px-3 py-2 mt-2 text-sm bg-rancho-pasto text-white rounded text-center"
            >
              Acceso interno
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}
