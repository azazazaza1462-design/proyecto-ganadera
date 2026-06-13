import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  const guard = await requirePermiso('reportes', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const animales = await prisma.animal.findMany({
    where: { activo: true },
    include: {
      tratamientos: { select: { costo: true } },
      raza: { select: { nombre: true } },
    },
  });

  const datos = animales.map((a) => {
    const totalCosto = a.tratamientos.reduce((acc, t) => acc + Number(t.costo ?? 0), 0);
    return {
      id: a.id,
      arete: a.arete,
      nombre: a.nombre,
      raza: a.raza.nombre,
      categoria: a.categoria,
      tratamientos: a.tratamientos.length,
      costoTotal: totalCosto,
    };
  });

  const totalGeneral = datos.reduce((acc, d) => acc + d.costoTotal, 0);
  const promedio = datos.length > 0 ? totalGeneral / datos.length : 0;

  return NextResponse.json({
    animales: datos.sort((a, b) => b.costoTotal - a.costoTotal),
    totalGeneral,
    promedio,
  });
}
