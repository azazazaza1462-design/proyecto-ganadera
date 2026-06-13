import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';
import { TipoEvento } from '@prisma/client';

const filtrosSchema = z.object({
  tipo: z.nativeEnum(TipoEvento).optional(),
  completado: z.enum(['true', 'false']).optional(),
  animalId: z.string().optional(),
  desde: z.string().optional(),
  hasta: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const guard = await requirePermiso('eventos', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { searchParams } = new URL(req.url);
  const parsed = filtrosSchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Parámetros inválidos' }, { status: 400 });
  }
  const f = parsed.data;

  const eventos = await prisma.evento.findMany({
    where: {
      ...(f.tipo ? { tipo: f.tipo } : {}),
      ...(f.completado ? { completado: f.completado === 'true' } : {}),
      ...(f.animalId ? { animalId: f.animalId } : {}),
      ...(f.desde || f.hasta
        ? {
            fechaProgramada: {
              ...(f.desde ? { gte: new Date(f.desde) } : {}),
              ...(f.hasta ? { lte: new Date(f.hasta) } : {}),
            },
          }
        : {}),
    },
    include: {
      animal: { include: { raza: true } },
      embrion: true,
      receptora: true,
      creadoPor: { select: { nombre: true } },
    },
    orderBy: { fechaProgramada: 'asc' },
  });

  return NextResponse.json(eventos);
}

const crearEventoSchema = z.object({
  animalId: z.string().min(1),
  tipo: z.nativeEnum(TipoEvento),
  fechaProgramada: z.string().datetime(),
  embrionId: z.string().optional().nullable(),
  receptoraId: z.string().optional().nullable(),
  observaciones: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('eventos', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearEventoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const evento = await prisma.evento.create({
    data: {
      animalId: parsed.data.animalId,
      tipo: parsed.data.tipo,
      fechaProgramada: new Date(parsed.data.fechaProgramada),
      embrionId: parsed.data.embrionId ?? null,
      receptoraId: parsed.data.receptoraId ?? null,
      observaciones: parsed.data.observaciones ?? null,
      creadoPorId: guard.session?.user.id,
    },
    include: { animal: { include: { raza: true } } },
  });

  return NextResponse.json(evento, { status: 201 });
}
