import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const guard = await requirePermiso('tratamientos', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { searchParams } = new URL(req.url);
  const animalId = searchParams.get('animalId');

  const tratamientos = await prisma.tratamiento.findMany({
    where: animalId ? { animalId } : undefined,
    include: {
      animal: { include: { raza: true } },
      aplicadoPor: { select: { nombre: true } },
    },
    orderBy: { fechaAplicacion: 'desc' },
  });
  return NextResponse.json(tratamientos);
}

const crearTratamientoSchema = z.object({
  animalId: z.string().min(1),
  medicamento: z.string().min(1),
  dosis: z.string().min(1),
  via: z.string().optional().nullable(),
  motivo: z.string().min(1),
  fechaAplicacion: z.string().datetime().optional(),
  costo: z.number().nonnegative().optional().nullable(),
  observaciones: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('tratamientos', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearTratamientoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const t = await prisma.tratamiento.create({
    data: {
      ...parsed.data,
      fechaAplicacion: parsed.data.fechaAplicacion ? new Date(parsed.data.fechaAplicacion) : new Date(),
      aplicadoPorId: guard.session?.user.id,
    },
  });
  return NextResponse.json(t, { status: 201 });
}
