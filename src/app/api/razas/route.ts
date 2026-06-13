import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  // Catálogo público
  const razas = await prisma.raza.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { animales: true } } },
  });
  return NextResponse.json(razas);
}

const crearRazaSchema = z.object({
  nombre: z.string().min(1),
  origen: z.string().optional().nullable(),
  descripcion: z.string().optional().nullable(),
  caracteristicas: z.string().optional().nullable(),
  fotoUrl: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('razas', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearRazaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const existe = await prisma.raza.findUnique({ where: { nombre: parsed.data.nombre } });
  if (existe) {
    return NextResponse.json({ error: 'Ya existe una raza con ese nombre' }, { status: 409 });
  }

  const raza = await prisma.raza.create({ data: parsed.data });
  return NextResponse.json(raza, { status: 201 });
}
