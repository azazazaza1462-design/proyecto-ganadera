import Link from 'next/link';
import { Crown, Snowflake, BadgeCheck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import AnimalCard from '@/components/public/AnimalCard';
import { CowIcon } from '@/components/icons';

export default async function HomePage() {
  const [config, razasDestacadas, animalesEstrella] = await Promise.all([
    prisma.configuracionRancho.findFirst(),
    prisma.raza.findMany({ take: 4, orderBy: { nombre: 'asc' } }),
    prisma.animal.findMany({
      where: { activo: true, estatusVenta: 'DISPONIBLE' },
      take: 4,
      orderBy: { precioVenta: 'desc' },
      select: {
        id: true,
        arete: true,
        nombre: true,
        sexo: true,
        categoria: true,
        calidadGenetica: true,
        precioVenta: true,
        fotoPrincipal: true,
        raza: { select: { nombre: true } },
      },
    }),
  ]);

  const nombre = config?.nombre || 'Rancho La Esperanza';

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-rancho-carbon text-rancho-crema">
        <div className="absolute inset-0 bg-[url('/hero-rancho.svg')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-rancho-carbon via-rancho-carbon/80 to-transparent" />
        <div className="container relative grid max-w-3xl gap-6 py-28 md:py-36">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-rancho-oro/40 bg-black/20 px-3 py-1 text-sm font-semibold uppercase tracking-wide text-rancho-oro backdrop-blur">
            🐂 {nombre}
          </p>
          <h1 className="font-serif text-4xl font-bold leading-[1.05] md:text-6xl">
            Genética premium <br className="hidden md:block" />en ganado bovino
          </h1>
          <p className="max-w-2xl text-lg text-rancho-crema/85">
            Producimos pie de cría, vientres y sementales de élite mediante transferencia
            embrionaria. Razas Brahman, Brangus, Angus, Wagyu y más, con pedigree
            certificado.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-2 rounded-xl bg-rancho-pasto px-6 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-rancho-pasto/90 hover:shadow-xl"
            >
              Ver catálogo →
            </Link>
            <Link
              href="/contacto"
              className="inline-flex items-center rounded-xl border border-rancho-crema/30 px-6 py-3 font-semibold backdrop-blur transition hover:bg-rancho-crema/10"
            >
              Contactar
            </Link>
          </div>
        </div>
      </section>

      {/* QUÉ HACEMOS */}
      <section className="container py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
            ¿Qué es la transferencia embrionaria?
          </h2>
          <p className="text-foreground/80 leading-relaxed">
            Es la tecnología que permite que una vaca de altísima genética (donadora)
            produzca decenas de crías al año, en lugar de una sola por reproducción
            natural. Los embriones se implantan en vacas receptoras que los gestan, y
            las crías nacen con la genética premium de la donadora y un toro élite.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <article className="card-surface p-6 transition hover:shadow-md hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600">
              <Crown className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-lg font-bold">Donadoras élite</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Hembras con genética excepcional, registradas y verificadas, productoras
              de óvulos de alta calidad.
            </p>
          </article>
          <article className="card-surface p-6 transition hover:shadow-md hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Snowflake className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-lg font-bold">Embriones congelados</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Inventario clasificado por calidad y trazabilidad completa de
              donadora × toro.
            </p>
          </article>
          <article className="card-surface p-6 transition hover:shadow-md hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rancho-pasto/15 text-rancho-pasto">
              <BadgeCheck className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-lg font-bold">Pie de cría certificado</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Crías con pedigree completo, listas para integrarse a su hato y elevar
              la genética.
            </p>
          </article>
        </div>
      </section>

      {/* RAZAS */}
      <section className="bg-muted/40 py-16">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Nuestras razas</h2>
            <p className="text-muted-foreground mt-2">
              Trabajamos con las razas más solicitadas del mercado mexicano y de exportación.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {razasDestacadas.map((raza) => (
              <div
                key={raza.id}
                className="card-surface p-5 text-center transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-rancho-tierra/10 text-rancho-tierra">
                  <CowIcon className="h-8 w-8" />
                </div>
                <h3 className="font-serif font-bold">{raza.nombre}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{raza.origen}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/genetica" className="text-rancho-pasto font-semibold hover:underline">
              Ver todas las razas y líneas genéticas →
            </Link>
          </div>
        </div>
      </section>

      {/* DESTACADOS EN VENTA */}
      {animalesEstrella.length > 0 && (
        <section className="container py-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold">Animales en venta</h2>
              <p className="text-muted-foreground mt-1">Selección destacada de nuestro catálogo.</p>
            </div>
            <Link href="/catalogo" className="text-rancho-pasto font-semibold hover:underline hidden md:inline">
              Ver todo →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {animalesEstrella.map((a) => (
              <AnimalCard key={a.id} animal={a} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-rancho-pasto text-white py-16">
        <div className="container text-center max-w-2xl">
          <h2 className="font-serif text-3xl md:text-4xl font-bold">
            ¿Buscas elevar la genética de tu hato?
          </h2>
          <p className="mt-3 text-white/90">
            Hablemos. Te asesoramos en la selección del animal o embrión ideal para tu operación.
          </p>
          {config?.whatsapp && (
            <a
              href={`https://wa.me/${config.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-6 rounded-md bg-white px-6 py-3 font-semibold text-rancho-pasto hover:bg-rancho-crema"
            >
              💬 Contactar por WhatsApp
            </a>
          )}
        </div>
      </section>
    </>
  );
}
