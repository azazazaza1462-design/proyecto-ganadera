import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const guard = await requirePermiso('pesajes', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { searchParams } = new URL(req.url);
  const animalId = searchParams.get('animalId');

  const pesajes = await prisma.pesaje.findMany({
    where: animalId ? { animalId } : undefined,
    include: { animal: { include: { raza: true } } },
    orderBy: { fecha: 'desc' },
  });
  return NextResponse.json(pesajes);
}

const crearPesajeSchema = z.object({
  animalId: z.string().min(1),
  peso: z.number().positive(),
  condicionCorporal: z.number().min(1).max(5).optional().nullable(),
  fecha: z.string().datetime().optional(),
  observaciones: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('pesajes', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearPesajeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const pesaje = await prisma.pesaje.create({
    data: {
      ...parsed.data,
      fecha: parsed.data.fecha ? new Date(parsed.data.fecha) : new Date(),
    },
  });

  // Actualizar peso actual del animal
  await prisma.animal.update({
    where: { id: parsed.data.animalId },
    data: {
      pesoActual: parsed.data.peso,
      ...(parsed.data.condicionCorporal ? { condicionCorporal: parsed.data.condicionCorporal } : {}),
    },
  });

  return NextResponse.json(pesaje, { status: 201 });
}
