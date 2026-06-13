import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  const guard = await requirePermiso('lineasGeneticas', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const lineas = await prisma.lineaGenetica.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { animales: true } } },
  });
  return NextResponse.json(lineas);
}

const crearLineaSchema = z.object({
  nombre: z.string().min(1),
  descripcion: z.string().optional().nullable(),
  origen: z.string().optional().nullable(),
  certificacion: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('lineasGeneticas', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearLineaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const linea = await prisma.lineaGenetica.create({ data: parsed.data });
  return NextResponse.json(linea, { status: 201 });
}
