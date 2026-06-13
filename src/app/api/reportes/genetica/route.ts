import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  const guard = await requirePermiso('reportes', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const [porRaza, porCalidad, topDonadoras] = await Promise.all([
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
      where: { activo: true, categoria: 'DONADORA' },
      include: {
        raza: { select: { nombre: true } },
        _count: { select: { hijosPorMadre: true, embrionesProducidos: true } },
      },
      take: 10,
    }),
  ]);

  const razas = await prisma.raza.findMany({ select: { id: true, nombre: true } });
  const mapaRazas = new Map(razas.map((r) => [r.id, r.nombre]));

  return NextResponse.json({
    porRaza: porRaza.map((r) => ({
      raza: mapaRazas.get(r.razaId) ?? '—',
      total: r._count._all,
    })),
    porCalidad: porCalidad.map((c) => ({
      calidad: c.calidadGenetica,
      total: c._count._all,
    })),
    topDonadoras: topDonadoras
      .map((d) => ({
        id: d.id,
        nombre: d.nombre ?? d.arete,
        raza: d.raza.nombre,
        crias: d._count.hijosPorMadre,
        embriones: d._count.embrionesProducidos,
      }))
      .sort((a, b) => b.crias + b.embriones - (a.crias + a.embriones))
      .slice(0, 10),
  });
}
