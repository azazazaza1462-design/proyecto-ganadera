import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';

export default async function Footer() {
  const config = await prisma.configuracionRancho.findFirst().catch(() => null);
  const nombre = config?.nombre || process.env.NEXT_PUBLIC_RANCHO_NOMBRE || 'Rancho La Esperanza';

  return (
    <footer className="mt-16 border-t border-border bg-rancho-carbon text-rancho-crema">
      <div className="container py-12 grid gap-8 md:grid-cols-3">
        <div>
          <h3 className="mb-3 flex items-center gap-2.5 font-serif text-xl font-bold">
            <Image src="/logo.svg" alt="" width={36} height={36} />
            {nombre}
          </h3>
          <p className="text-sm text-rancho-crema/70 leading-relaxed">
            {config?.descripcion ?? 'Genética bovina premium mediante transferencia embrionaria.'}
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Navegación</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-rancho-oro">Inicio</Link></li>
            <li><Link href="/nosotros" className="hover:text-rancho-oro">Nosotros</Link></li>
            <li><Link href="/genetica" className="hover:text-rancho-oro">Genética</Link></li>
            <li><Link href="/catalogo" className="hover:text-rancho-oro">Catálogo</Link></li>
            <li><Link href="/contacto" className="hover:text-rancho-oro">Contacto</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Contacto</h4>
          <ul className="space-y-2 text-sm text-rancho-crema/80">
            {config?.direccion && <li>📍 {config.direccion}</li>}
            {config?.telefono && <li>📞 {config.telefono}</li>}
            {config?.email && <li>✉️ {config.email}</li>}
            {config?.whatsapp && (
              <li>
                <a
                  href={`https://wa.me/${config.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-rancho-oro"
                >
                  💬 WhatsApp
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-rancho-crema/20 py-4 text-center text-xs text-rancho-crema/60">
        © {new Date().getFullYear()} {nombre} — Todos los derechos reservados.
      </div>
    </footer>
  );
}
