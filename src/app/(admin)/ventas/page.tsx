import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { EstatusVenta } from '@prisma/client';
import { Banknote, Clock, CheckCircle2, ExternalLink, Pencil } from 'lucide-react';
import AnimalThumb from '@/components/admin/AnimalThumb';
import {
  formatearMoneda,
  etiquetaCategoria,
  etiquetaCalidad,
  etiquetaEstatusVenta,
  colorCalidad,
  colorEstatusVenta,
} from '@/lib/utils';

export default async function VentasAdminPage() {
  const animales = await prisma.animal.findMany({
    where: {
      activo: true,
      estatusVenta: { not: EstatusVenta.NO_DISPONIBLE },
    },
    include: { raza: true },
    orderBy: { precioVenta: 'desc' },
  });

  const totales = animales.reduce(
    (acc, a) => {
      const precio = Number(a.precioVenta ?? 0);
      if (a.estatusVenta === 'DISPONIBLE') { acc.disponible += precio; acc.nDisp++; }
      if (a.estatusVenta === 'RESERVADO') { acc.reservado += precio; acc.nResv++; }
      if (a.estatusVenta === 'VENDIDO') { acc.vendido += precio; acc.nVend++; }
      return acc;
    },
    { disponible: 0, reservado: 0, vendido: 0, nDisp: 0, nResv: 0, nVend: 0 }
  );

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
          <Banknote className="h-6 w-6" />
        </div>
        <div>
          <h1 className="section-title text-3xl">Ventas</h1>
          <p className="text-muted-foreground text-sm">{animales.length} animales en gestión de venta</p>
        </div>
      </header>

      <section className="grid sm:grid-cols-3 gap-4">
        <MoneyCard
          titulo="Inventario disponible"
          monto={totales.disponible}
          sub={`${totales.nDisp} ${totales.nDisp === 1 ? 'animal' : 'animales'}`}
          Icono={Banknote}
          gradiente="from-emerald-500 to-green-600"
        />
        <MoneyCard
          titulo="Reservado"
          monto={totales.reservado}
          sub={`${totales.nResv} ${totales.nResv === 1 ? 'animal' : 'animales'}`}
          Icono={Clock}
          gradiente="from-amber-400 to-orange-500"
        />
        <MoneyCard
          titulo="Vendido (histórico)"
          monto={totales.vendido}
          sub={`${totales.nVend} ${totales.nVend === 1 ? 'venta' : 'ventas'}`}
          Icono={CheckCircle2}
          gradiente="from-zinc-600 to-zinc-800"
        />
      </section>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Animal</th>
                <th className="px-4 py-3 font-semibold">Raza</th>
                <th className="px-4 py-3 font-semibold">Categoría</th>
                <th className="px-4 py-3 font-semibold">Calidad</th>
                <th className="px-4 py-3 font-semibold">Precio</th>
                <th className="px-4 py-3 font-semibold">Estatus</th>
                <th className="px-4 py-3 font-semibold">Sitio</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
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
                  <td className="px-4 py-3">{a.raza.nombre}</td>
                  <td className="px-4 py-3">{etiquetaCategoria[a.categoria]}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${colorCalidad(a.calidadGenetica)}`}>
                      {etiquetaCalidad[a.calidadGenetica]}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-rancho-pasto tabular-nums">
                    {a.precioVenta ? formatearMoneda(a.precioVenta as unknown as number) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${colorEstatusVenta(a.estatusVenta)}`}>
                      {etiquetaEstatusVenta[a.estatusVenta]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/catalogo/${a.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs text-rancho-pasto hover:underline"
                    >
                      Ver <ExternalLink className="h-3 w-3" />
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/animales/${a.id}/editar`} className="btn-outline px-3 py-1.5 text-xs">
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </Link>
                  </td>
                </tr>
              ))}
              {animales.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <Banknote className="mx-auto h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-2 text-muted-foreground">No hay animales en venta.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MoneyCard({
  titulo,
  monto,
  sub,
  Icono,
  gradiente,
}: {
  titulo: string;
  monto: number;
  sub: string;
  Icono: React.ComponentType<{ className?: string }>;
  gradiente: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradiente} p-5 text-white shadow-sm`}>
      <div className="absolute -right-4 -top-4 opacity-15">
        <Icono className="h-24 w-24" />
      </div>
      <div className="relative">
        <p className="text-sm font-medium text-white/85">{titulo}</p>
        <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">{formatearMoneda(monto)}</p>
        <p className="mt-1 text-xs text-white/75">{sub}</p>
      </div>
    </div>
  );
}
