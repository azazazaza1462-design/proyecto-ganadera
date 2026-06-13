import { prisma } from '@/lib/prisma';
import AnimalCard from '@/components/public/AnimalCard';
import { CategoriaAnimal, Sexo, CalidadGenetica, EstatusVenta } from '@prisma/client';
import Link from 'next/link';
import { etiquetaCategoria, etiquetaCalidad, etiquetaSexo } from '@/lib/utils';

type SearchParams = Promise<{
  raza?: string;
  categoria?: string;
  sexo?: string;
  calidad?: string;
  orden?: string;
}>;

export default async function CatalogoPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const razaFiltro = params.raza;
  const categoriaFiltro = params.categoria as CategoriaAnimal | undefined;
  const sexoFiltro = params.sexo as Sexo | undefined;
  const calidadFiltro = params.calidad as CalidadGenetica | undefined;
  const orden = params.orden ?? 'precio-desc';

  const orderBy =
    orden === 'precio-asc'
      ? { precioVenta: 'asc' as const }
      : orden === 'recientes'
        ? { createdAt: 'desc' as const }
        : { precioVenta: 'desc' as const };

  const [razas, animales, totalDisponible] = await Promise.all([
    prisma.raza.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.animal.findMany({
      where: {
        activo: true,
        estatusVenta: { in: [EstatusVenta.DISPONIBLE, EstatusVenta.RESERVADO] },
        ...(razaFiltro ? { razaId: razaFiltro } : {}),
        ...(categoriaFiltro ? { categoria: categoriaFiltro } : {}),
        ...(sexoFiltro ? { sexo: sexoFiltro } : {}),
        ...(calidadFiltro ? { calidadGenetica: calidadFiltro } : {}),
      },
      include: { raza: true },
      orderBy,
    }),
    prisma.animal.count({
      where: { activo: true, estatusVenta: EstatusVenta.DISPONIBLE },
    }),
  ]);

  const filtrosActivos = [razaFiltro, categoriaFiltro, sexoFiltro, calidadFiltro].filter(Boolean).length;

  return (
    <div>
      {/* HERO */}
      <div className="relative bg-gradient-to-br from-rancho-pasto via-rancho-tierra to-rancho-carbon text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: 'url(/hero-rancho.jpg)' }}
        />
        <div className="relative container py-16">
          <p className="text-rancho-oro font-semibold uppercase tracking-widest text-xs mb-2">
            Genética premium
          </p>
          <h1 className="font-serif text-5xl md:text-6xl font-bold leading-tight">
            Catálogo de animales
          </h1>
          <p className="text-white/85 text-lg mt-3 max-w-2xl">
            Pie de cría, vientres certificados y sementales de alta genética disponibles para venta.
            Cada animal con trazabilidad genealógica completa.
          </p>
          <div className="mt-6 flex flex-wrap gap-6 text-sm">
            <div>
              <p className="text-3xl font-bold text-rancho-oro">{totalDisponible}</p>
              <p className="text-white/70">Disponibles ahora</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-rancho-oro">{razas.length}</p>
              <p className="text-white/70">Razas en oferta</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-10">
        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          {/* FILTROS */}
          <aside>
            <div className="lg:sticky lg:top-24 space-y-6 rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-serif font-bold text-lg">Filtros</h2>
                {filtrosActivos > 0 && (
                  <Link
                    href="/catalogo"
                    className="text-xs text-rancho-pasto font-semibold hover:underline"
                  >
                    Limpiar ({filtrosActivos})
                  </Link>
                )}
              </div>

              <FiltroGrupo titulo="Raza">
                <FiltroOpcion href={construirHref({ ...params, raza: undefined })} activa={!razaFiltro}>
                  Todas las razas
                </FiltroOpcion>
                {razas.map((r) => (
                  <FiltroOpcion
                    key={r.id}
                    href={construirHref({ ...params, raza: r.id })}
                    activa={razaFiltro === r.id}
                  >
                    {r.nombre}
                  </FiltroOpcion>
                ))}
              </FiltroGrupo>

              <FiltroGrupo titulo="Categoría">
                <FiltroOpcion href={construirHref({ ...params, categoria: undefined })} activa={!categoriaFiltro}>
                  Todas
                </FiltroOpcion>
                {Object.values(CategoriaAnimal).map((cat) => (
                  <FiltroOpcion
                    key={cat}
                    href={construirHref({ ...params, categoria: cat })}
                    activa={categoriaFiltro === cat}
                  >
                    {etiquetaCategoria[cat]}
                  </FiltroOpcion>
                ))}
              </FiltroGrupo>

              <FiltroGrupo titulo="Sexo">
                <FiltroOpcion href={construirHref({ ...params, sexo: undefined })} activa={!sexoFiltro}>
                  Ambos
                </FiltroOpcion>
                {Object.values(Sexo).map((s) => (
                  <FiltroOpcion
                    key={s}
                    href={construirHref({ ...params, sexo: s })}
                    activa={sexoFiltro === s}
                  >
                    {etiquetaSexo[s]}
                  </FiltroOpcion>
                ))}
              </FiltroGrupo>

              <FiltroGrupo titulo="Calidad genética">
                <FiltroOpcion href={construirHref({ ...params, calidad: undefined })} activa={!calidadFiltro}>
                  Todas
                </FiltroOpcion>
                {Object.values(CalidadGenetica).map((c) => (
                  <FiltroOpcion
                    key={c}
                    href={construirHref({ ...params, calidad: c })}
                    activa={calidadFiltro === c}
                  >
                    {etiquetaCalidad[c]}
                  </FiltroOpcion>
                ))}
              </FiltroGrupo>
            </div>
          </aside>

          {/* RESULTADOS */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-border">
              <p className="text-sm text-muted-foreground">
                Mostrando <span className="font-bold text-foreground">{animales.length}</span>{' '}
                {animales.length === 1 ? 'animal' : 'animales'}
              </p>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground">Ordenar:</label>
                <div className="flex gap-1">
                  <OrdenBoton href={construirHref({ ...params, orden: 'precio-desc' })} activa={orden === 'precio-desc'}>
                    Precio ↓
                  </OrdenBoton>
                  <OrdenBoton href={construirHref({ ...params, orden: 'precio-asc' })} activa={orden === 'precio-asc'}>
                    Precio ↑
                  </OrdenBoton>
                  <OrdenBoton href={construirHref({ ...params, orden: 'recientes' })} activa={orden === 'recientes'}>
                    Recientes
                  </OrdenBoton>
                </div>
              </div>
            </div>

            {animales.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-border p-16 text-center bg-muted/20">
                <div className="text-5xl mb-3">🔍</div>
                <p className="font-serif text-xl font-bold mb-2">No encontramos animales</p>
                <p className="text-muted-foreground mb-4">
                  No hay animales que coincidan con los filtros seleccionados.
                </p>
                <Link
                  href="/catalogo"
                  className="inline-block bg-rancho-pasto text-white font-semibold px-5 py-2 rounded-lg hover:bg-rancho-pasto/90 transition"
                >
                  Limpiar filtros
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {animales.map((a) => (
                  <AnimalCard key={a.id} animal={a} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function construirHref(params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) sp.set(k, v);
  });
  const qs = sp.toString();
  return qs ? `/catalogo?${qs}` : '/catalogo';
}

function FiltroGrupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
        {titulo}
      </h3>
      <ul className="space-y-1">{children}</ul>
    </div>
  );
}

function FiltroOpcion({
  href,
  activa,
  children,
}: {
  href: string;
  activa: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`block text-sm px-3 py-1.5 rounded-md transition-colors ${
          activa
            ? 'bg-rancho-pasto text-white font-semibold shadow-sm'
            : 'text-foreground/80 hover:bg-muted'
        }`}
      >
        {children}
      </Link>
    </li>
  );
}

function OrdenBoton({ href, activa, children }: { href: string; activa: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`text-xs px-2.5 py-1.5 rounded-md font-medium transition ${
        activa ? 'bg-rancho-pasto text-white' : 'border border-border bg-background hover:bg-muted'
      }`}
    >
      {children}
    </Link>
  );
}
