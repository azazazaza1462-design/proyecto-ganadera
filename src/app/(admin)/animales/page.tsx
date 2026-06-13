import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Plus, Search, MapPin } from 'lucide-react';
import { CowIcon } from '@/components/icons';
import AnimalThumb from '@/components/admin/AnimalThumb';
import {
  CategoriaAnimal,
  EstatusReproductivo,
  CalidadGenetica,
} from '@prisma/client';
import {
  etiquetaCategoria,
  etiquetaEstatusReproductivo,
  etiquetaCalidad,
  etiquetaSexo,
  colorEstatusReproductivo,
  colorCalidad,
  formatearNumero,
  calcularEdad,
} from '@/lib/utils';

type SearchParams = Promise<{
  q?: string;
  categoria?: string;
  raza?: string;
  estatus?: string;
  ubicacion?: string;
  calidad?: string;
}>;

export default async function AnimalesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = params.q?.trim();
  const categoria = params.categoria as CategoriaAnimal | undefined;
  const razaId = params.raza;
  const estatus = params.estatus as EstatusReproductivo | undefined;
  const ubicacion = params.ubicacion?.trim();
  const calidad = params.calidad as CalidadGenetica | undefined;

  const [animales, razas] = await Promise.all([
    prisma.animal.findMany({
      where: {
        activo: true,
        ...(categoria ? { categoria } : {}),
        ...(razaId ? { razaId } : {}),
        ...(estatus ? { estatusReproductivo: estatus } : {}),
        ...(ubicacion ? { ubicacion: { contains: ubicacion, mode: 'insensitive' as const } } : {}),
        ...(calidad ? { calidadGenetica: calidad } : {}),
        ...(q
          ? {
              OR: [
                { arete: { contains: q, mode: 'insensitive' as const } },
                { nombre: { contains: q, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      },
      include: { raza: true, lineaGenetica: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.raza.findMany({ orderBy: { nombre: 'asc' } }),
  ]);

  const hayFiltros = Boolean(q || categoria || razaId || estatus || ubicacion || calidad);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rancho-pasto/15 text-rancho-pasto">
            <CowIcon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="section-title text-3xl">Animales</h1>
            <p className="text-muted-foreground text-sm">{animales.length} animales activos</p>
          </div>
        </div>
        <Link href="/animales/nuevo" className="btn-primary">
          <Plus className="h-4 w-4" /> Nuevo animal
        </Link>
      </header>

      {/* FILTROS */}
      <form className="card-surface p-4 grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Buscar arete o nombre…" className="input pl-9" />
        </div>
        <select name="categoria" defaultValue={categoria ?? ''} className="select">
          <option value="">Todas las categorías</option>
          {Object.values(CategoriaAnimal).map((c) => (
            <option key={c} value={c}>{etiquetaCategoria[c]}</option>
          ))}
        </select>
        <select name="raza" defaultValue={razaId ?? ''} className="select">
          <option value="">Todas las razas</option>
          {razas.map((r) => (
            <option key={r.id} value={r.id}>{r.nombre}</option>
          ))}
        </select>
        <select name="estatus" defaultValue={estatus ?? ''} className="select">
          <option value="">Cualquier estatus</option>
          {Object.values(EstatusReproductivo).map((e) => (
            <option key={e} value={e}>{etiquetaEstatusReproductivo[e]}</option>
          ))}
        </select>
        <select name="calidad" defaultValue={calidad ?? ''} className="select">
          <option value="">Cualquier calidad</option>
          {Object.values(CalidadGenetica).map((c) => (
            <option key={c} value={c}>{etiquetaCalidad[c]}</option>
          ))}
        </select>
        <div className="sm:col-span-2 lg:col-span-6 flex gap-2">
          <button type="submit" className="btn-primary">Filtrar</button>
          {hayFiltros && (
            <Link href="/animales" className="btn-ghost">Limpiar</Link>
          )}
        </div>
      </form>

      {/* TABLA */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Animal</th>
                <th className="px-4 py-3 font-semibold">Categoría</th>
                <th className="px-4 py-3 font-semibold">Sexo</th>
                <th className="px-4 py-3 font-semibold">Raza</th>
                <th className="px-4 py-3 font-semibold">Calidad</th>
                <th className="px-4 py-3 font-semibold">Estatus reproductivo</th>
                <th className="px-4 py-3 font-semibold">Edad</th>
                <th className="px-4 py-3 font-semibold">Peso</th>
                <th className="px-4 py-3 font-semibold">Ubicación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {animales.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center">
                    <CowIcon className="mx-auto h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-2 text-muted-foreground">No hay animales que coincidan.</p>
                    <Link href="/animales/nuevo" className="mt-3 inline-flex text-sm font-semibold text-rancho-pasto hover:underline">
                      + Registrar el primero
                    </Link>
                  </td>
                </tr>
              )}
              {animales.map((a) => (
                <tr key={a.id} className="group transition-colors hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link href={`/animales/${a.id}`} className="flex items-center gap-3">
                      <AnimalThumb
                        fotoPrincipal={a.fotoPrincipal}
                        raza={a.raza.nombre}
                        categoria={a.categoria}
                        alt={a.nombre ?? a.arete}
                        className="h-11 w-11"
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold leading-tight group-hover:text-rancho-pasto">
                          {a.nombre ?? 'Sin nombre'}
                        </span>
                        <span className="block font-mono text-xs text-muted-foreground">{a.arete}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">{etiquetaCategoria[a.categoria]}</td>
                  <td className="px-4 py-3">{etiquetaSexo[a.sexo]}</td>
                  <td className="px-4 py-3">{a.raza.nombre}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${colorCalidad(a.calidadGenetica)}`}>
                      {etiquetaCalidad[a.calidadGenetica]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${colorEstatusReproductivo(a.estatusReproductivo)}`}>
                      {etiquetaEstatusReproductivo[a.estatusReproductivo]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{calcularEdad(a.fechaNacimiento)}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                    {a.pesoActual ? `${formatearNumero(a.pesoActual)} kg` : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {a.ubicacion ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {a.ubicacion}
                      </span>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
