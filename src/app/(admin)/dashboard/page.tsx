import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import {
  Crown,
  HeartPulse,
  Banknote,
  Snowflake,
  Baby,
  TrendingUp,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  PartyPopper,
} from 'lucide-react';
import { CowIcon } from '@/components/icons';
import {
  formatearFechaCorta,
  fechaRelativa,
  etiquetaTipoEvento,
  etiquetaEstatusReproductivo,
  colorEstatusReproductivo,
} from '@/lib/utils';

export default async function DashboardPage() {
  const session = await auth();
  const esAdmin = session?.user.rol === 'ADMIN';

  const inicioHoy = new Date();
  inicioHoy.setHours(0, 0, 0, 0);
  const finHoy = new Date(inicioHoy);
  finHoy.setHours(23, 59, 59, 999);
  const en30Dias = new Date();
  en30Dias.setDate(en30Dias.getDate() + 30);

  const [
    totalAnimales,
    totalDonadoras,
    totalReceptorasPrenadas,
    totalEnVenta,
    embrionesDisponibles,
    eventosHoy,
    proximosPartos,
    eventosAtrasados,
    partosUltimoMes,
    diagsUltimoMes,
  ] = await Promise.all([
    prisma.animal.count({ where: { activo: true } }),
    prisma.animal.count({ where: { activo: true, categoria: 'DONADORA' } }),
    prisma.animal.count({
      where: {
        activo: true,
        estatusReproductivo: { in: ['PRENADA_CONFIRMADA', 'GESTACION_TEMPRANA', 'GESTACION_MEDIA', 'GESTACION_TARDIA', 'PROXIMA_PARTO'] },
      },
    }),
    prisma.animal.count({ where: { activo: true, estatusVenta: 'DISPONIBLE' } }),
    prisma.embrion.count({ where: { estatus: 'DISPONIBLE' } }),
    prisma.evento.findMany({
      where: { completado: false, fechaProgramada: { gte: inicioHoy, lte: finHoy } },
      include: { animal: { include: { raza: true } } },
      orderBy: { fechaProgramada: 'asc' },
    }),
    prisma.evento.findMany({
      where: { tipo: 'PARTO', completado: false, fechaProgramada: { lte: en30Dias } },
      include: { animal: { include: { raza: true } } },
      orderBy: { fechaProgramada: 'asc' },
      take: 5,
    }),
    prisma.evento.findMany({
      where: { completado: false, fechaProgramada: { lt: inicioHoy } },
      include: { animal: { include: { raza: true } } },
      orderBy: { fechaProgramada: 'asc' },
      take: 5,
    }),
    prisma.evento.count({
      where: {
        tipo: 'PARTO',
        completado: true,
        fechaRealizada: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.evento.count({
      where: {
        tipo: 'DIAGNOSTICO_GESTACION',
        completado: true,
        fechaRealizada: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  const tasaPrenez = diagsUltimoMes > 0
    ? Math.round((totalReceptorasPrenadas / Math.max(totalReceptorasPrenadas + 5, 1)) * 100)
    : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title text-3xl">¡Buen día, {session?.user.nombre?.split(' ')[0]}! 👋</h1>
          <p className="text-muted-foreground mt-1">Este es el estado de tu rancho hoy.</p>
        </div>
        <span className="badge bg-card border border-border text-foreground/70">
          <CalendarCheck className="h-3.5 w-3.5 text-rancho-pasto" />
          {formatearFechaCorta(new Date())}
        </span>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard titulo="Total animales" valor={totalAnimales} Icono={CowIcon} color="verde" href="/animales" />
        <KpiCard titulo="Donadoras" valor={totalDonadoras} Icono={Crown} color="oro" href="/animales?categoria=DONADORA" />
        <KpiCard titulo="Receptoras preñadas" valor={totalReceptorasPrenadas} Icono={HeartPulse} color="rosa" />
        {esAdmin && (
          <KpiCard titulo="En venta" valor={totalEnVenta} Icono={Banknote} color="esmeralda" href="/ventas" />
        )}
        <KpiCard titulo="Embriones disponibles" valor={embrionesDisponibles} Icono={Snowflake} color="cielo" href="/embriones" />
        {esAdmin && (
          <KpiCard titulo="Partos último mes" valor={partosUltimoMes} Icono={Baby} color="naranja" />
        )}
        {esAdmin && (
          <KpiCard titulo="Tasa de preñez (estim.)" valor={`${tasaPrenez}%`} Icono={TrendingUp} color="morado" />
        )}
      </section>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* EVENTOS HOY */}
        <section className="card-surface p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rancho-pasto/15 text-rancho-pasto">
              <ClipboardList className="h-5 w-5" />
            </div>
            <h2 className="section-title text-lg">Pendientes de hoy</h2>
            {eventosHoy.length > 0 && (
              <span className="badge bg-rancho-pasto/15 text-rancho-pasto ml-auto">{eventosHoy.length}</span>
            )}
          </div>
          {eventosHoy.length === 0 ? (
            <EmptyState icon={<PartyPopper className="h-8 w-8" />} texto="¡Sin pendientes para hoy!" />
          ) : (
            <ul className="space-y-2">
              {eventosHoy.map((e) => (
                <li key={e.id} className="flex items-start gap-3 rounded-xl border border-border/60 p-3 hover:bg-muted/40 transition-colors">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-rancho-tierra">
                    <ClipboardList className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{etiquetaTipoEvento[e.tipo]}</p>
                    <Link href={`/animales/${e.animal.id}`} className="text-sm text-rancho-pasto hover:underline">
                      {e.animal.nombre ?? e.animal.arete} · {e.animal.raza.nombre}
                    </Link>
                    {e.observaciones && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{e.observaciones}</p>
                    )}
                  </div>
                  <Link href="/eventos" className="btn-primary px-3 py-1.5 text-xs shrink-0">Marcar</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ATRASADOS */}
        <section className="card-surface p-5 border-destructive/30 bg-destructive/[0.03]">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="section-title text-lg">Eventos atrasados</h2>
            {eventosAtrasados.length > 0 && (
              <span className="badge bg-destructive/15 text-destructive ml-auto">{eventosAtrasados.length}</span>
            )}
          </div>
          {eventosAtrasados.length === 0 ? (
            <EmptyState icon={<CalendarCheck className="h-8 w-8" />} texto="Sin atrasos. Excelente." />
          ) : (
            <ul className="space-y-2">
              {eventosAtrasados.map((e) => (
                <li key={e.id} className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/[0.04] p-3">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{etiquetaTipoEvento[e.tipo]}</p>
                    <p className="text-xs text-muted-foreground">
                      {e.animal.nombre ?? e.animal.arete} — {fechaRelativa(e.fechaProgramada)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* PRÓXIMOS PARTOS */}
      <section className="card-surface p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/15 text-pink-600">
            <Baby className="h-5 w-5" />
          </div>
          <h2 className="section-title text-lg">Próximos partos (30 días)</h2>
        </div>
        {proximosPartos.length === 0 ? (
          <EmptyState icon={<Baby className="h-8 w-8" />} texto="No hay partos programados en los próximos 30 días." />
        ) : (
          <ul className="divide-y divide-border/60">
            {proximosPartos.map((e) => (
              <li key={e.id} className="py-3 flex items-center justify-between gap-3 flex-wrap">
                <Link href={`/animales/${e.animal.id}`} className="font-semibold hover:text-rancho-pasto">
                  {e.animal.nombre ?? e.animal.arete}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">{e.animal.raza.nombre}</span>
                </Link>
                <div className="flex items-center gap-3">
                  <span className={`badge ${colorEstatusReproductivo(e.animal.estatusReproductivo)}`}>
                    {etiquetaEstatusReproductivo[e.animal.estatusReproductivo]}
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {formatearFechaCorta(e.fechaProgramada)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const COLORES: Record<string, string> = {
  verde: 'bg-rancho-pasto/15 text-rancho-pasto',
  oro: 'bg-amber-400/20 text-amber-600',
  rosa: 'bg-pink-500/15 text-pink-600',
  esmeralda: 'bg-emerald-500/15 text-emerald-600',
  cielo: 'bg-sky-500/15 text-sky-600',
  naranja: 'bg-orange-500/15 text-orange-600',
  morado: 'bg-violet-500/15 text-violet-600',
};

function KpiCard({
  titulo,
  valor,
  Icono,
  color,
  href,
}: {
  titulo: string;
  valor: number | string;
  Icono: React.ComponentType<{ className?: string }>;
  color: keyof typeof COLORES | string;
  href?: string;
}) {
  const inner = (
    <div className="card-surface group h-full p-4 sm:p-5 transition-all hover:shadow-md hover:-translate-y-0.5">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${COLORES[color] ?? COLORES.verde}`}>
        <Icono className="h-5 w-5" />
      </div>
      <p className="text-3xl font-bold tracking-tight tabular-nums">{valor}</p>
      <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
        {titulo}
        {href && <ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />}
      </p>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function EmptyState({ icon, texto }: { icon: React.ReactNode; texto: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-center text-muted-foreground">
      <div className="text-muted-foreground/40">{icon}</div>
      <p className="text-sm">{texto}</p>
    </div>
  );
}
