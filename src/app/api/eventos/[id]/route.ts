import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

type Ctx = { params: Promise<{ id: string }> };

const actualizarSchema = z.object({
  completado: z.boolean().optional(),
  fechaRealizada: z.string().datetime().optional().nullable(),
  fechaProgramada: z.string().datetime().optional(),
  resultado: z.string().optional().nullable(),
  observaciones: z.string().optional().nullable(),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const guard = await requirePermiso('eventos', 'completar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { id } = await ctx.params;

  const body = await req.json().catch(() => null);
  const parsed = actualizarSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const evento = await prisma.evento.update({
    where: { id },
    data: {
      ...data,
      fechaRealizada: data.fechaRealizada ? new Date(data.fechaRealizada) : undefined,
      fechaProgramada: data.fechaProgramada ? new Date(data.fechaProgramada) : undefined,
      // Si marca completado=true sin fecha realizada, asume hoy
      ...(data.completado === true && !data.fechaRealizada
        ? { fechaRealizada: new Date() }
        : {}),
    },
    include: { animal: { include: { raza: true } } },
  });

  return NextResponse.json(evento);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const guard = await requirePermiso('eventos', 'eliminar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { id } = await ctx.params;
  await prisma.evento.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
