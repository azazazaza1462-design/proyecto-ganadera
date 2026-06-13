import { prisma } from '@/lib/prisma';
import ReportesCharts from './ReportesCharts';

export default async function ReportesPage() {
  // Reusamos lógica de los endpoints directamente
  const [porRaza, porCalidad, animales, topDonadoras, partosPorMes, diagsPorMes] = await Promise.all([
    prisma.animal.groupBy({
      by: ['razaId'],
      where: { activo: true },
      _count: { _all: true },
    }),
    prisma.animal.groupBy({
      by: ['calidadGenetica'],
      where: { activo: true },
      _count: { _all: true },
    }),
    prisma.animal.findMany({
      where: { activo: true },
      include: {
        tratamientos: { select: { costo: true } },
        raza: { select: { nombre: true } },
      },
    }),
    prisma.animal.findMany({
      where: { activo: true, categoria: 'DONADORA' },
      include: {
        raza: { select: { nombre: true } },
        _count: { select: { hijosPorMadre: true, embrionesProducidos: true } },
      },
    }),
    prisma.evento.findMany({
      where: { tipo: 'PARTO', completado: true, fechaRealizada: { gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } },
      select: { fechaRealizada: true },
    }),
    prisma.evento.findMany({
      where: { tipo: 'DIAGNOSTICO_GESTACION', completado: true, fechaRealizada: { gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } },
      select: { fechaRealizada: true, resultado: true },
    }),
  ]);

  const razas = await prisma.raza.findMany({ select: { id: true, nombre: true } });
  const mapaRazas = new Map(razas.map((r) => [r.id, r.nombre]));

  // Costos
  const costos = animales
    .map((a) => ({
      arete: a.arete,
      nombre: a.nombre,
      raza: a.raza.nombre,
      costoTotal: a.tratamientos.reduce((acc, t) => acc + Number(t.costo ?? 0), 0),
    }))
    .filter((c) => c.costoTotal > 0)
    .sort((a, b) => b.costoTotal - a.costoTotal)
    .slice(0, 10);

  // Tasa de preñez por mes
  const meses: Record<string, { mes: string; positivos: number; total: number }> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    meses[key] = { mes: key, positivos: 0, total: 0 };
  }
  diagsPorMes.forEach((d) => {
    if (!d.fechaRealizada) return;
    const key = `${d.fechaRealizada.getFullYear()}-${String(d.fechaRealizada.getMonth() + 1).padStart(2, '0')}`;
    if (meses[key]) {
      meses[key].total++;
      if (d.resultado?.toUpperCase().includes('POSITIVO')) meses[key].positivos++;
    }
  });
  const seriePrenez = Object.values(meses).map((m) => ({
    mes: m.mes,
    tasa: m.total > 0 ? Math.round((m.positivos / m.total) * 100) : 0,
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">Reportes</h1>
        <p className="text-muted-foreground">Métricas clave del rancho.</p>
      </header>
      <ReportesCharts
        porRaza={porRaza.map((r) => ({ raza: mapaRazas.get(r.razaId) ?? '—', total: r._count._all }))}
        porCalidad={porCalidad.map((c) => ({ calidad: c.calidadGenetica, total: c._count._all }))}
        topDonadoras={topDonadoras
          .map((d) => ({
            nombre: d.nombre ?? d.arete,
            raza: d.raza.nombre,
            crias: d._count.hijosPorMadre,
            embriones: d._count.embrionesProducidos,
            total: d._count.hijosPorMadre + d._count.embrionesProducidos,
          }))
          .sort((a, b) => b.total - a.total)
          .slice(0, 5)}
        costos={costos}
        seriePrenez={seriePrenez}
        partosUltimos180={partosPorMes.length}
      />
    </div>
  );
}
