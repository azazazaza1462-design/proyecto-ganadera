import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  const guard = await requirePermiso('eventos', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const inicioHoy = new Date();
  inicioHoy.setHours(0, 0, 0, 0);
  const finProximos7 = new Date();
  finProximos7.setHours(23, 59, 59, 999);
  finProximos7.setDate(finProximos7.getDate() + 7);

  const [pendientesHoy, proximos7Dias, atrasados] = await Promise.all([
    prisma.evento.findMany({
      where: {
        completado: false,
        fechaProgramada: {
          gte: inicioHoy,
          lt: new Date(inicioHoy.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      include: {
        animal: { include: { raza: true } },
        creadoPor: { select: { nombre: true } },
      },
      orderBy: { fechaProgramada: 'asc' },
    }),
    prisma.evento.findMany({
      where: {
        completado: false,
        fechaProgramada: {
          gte: new Date(inicioHoy.getTime() + 24 * 60 * 60 * 1000),
          lte: finProximos7,
        },
      },
      include: {
        animal: { include: { raza: true } },
      },
      orderBy: { fechaProgramada: 'asc' },
    }),
    prisma.evento.findMany({
      where: {
        completado: false,
        fechaProgramada: { lt: inicioHoy },
      },
      include: {
        animal: { include: { raza: true } },
      },
      orderBy: { fechaProgramada: 'asc' },
    }),
  ]);

  return NextResponse.json({ pendientesHoy, proximos7Dias, atrasados });
}
