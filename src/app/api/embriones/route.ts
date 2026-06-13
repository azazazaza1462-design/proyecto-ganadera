import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';
import { EstatusEmbrion } from '@prisma/client';

export async function GET(req: NextRequest) {
  const guard = await requirePermiso('embriones', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { searchParams } = new URL(req.url);
  const estatus = searchParams.get('estatus') as EstatusEmbrion | null;

  const embriones = await prisma.embrion.findMany({
    where: estatus ? { estatus } : undefined,
    include: {
      donadora: { include: { raza: true } },
      toro: { include: { raza: true } },
    },
    orderBy: { fechaProduccion: 'desc' },
  });

  // Empleado no ve costos
  if (guard.session?.user.rol === 'EMPLEADO') {
    return NextResponse.json(embriones.map((e) => ({ ...e, costo: null })));
  }

  return NextResponse.json(embriones);
}

const crearEmbrionSchema = z.object({
  codigo: z.string().min(1),
  donadoraId: z.string().min(1),
  toroId: z.string().optional().nullable(),
  toroExterno: z.string().optional().nullable(),
  fechaProduccion: z.string().datetime(),
  calidad: z.string().optional().nullable(),
  ubicacionTermo: z.string().optional().nullable(),
  costo: z.number().nonnegative().optional().nullable(),
  estatus: z.nativeEnum(EstatusEmbrion).optional(),
  observaciones: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('embriones', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearEmbrionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const existe = await prisma.embrion.findUnique({ where: { codigo: parsed.data.codigo } });
  if (existe) {
    return NextResponse.json({ error: 'Ya existe un embrión con ese código' }, { status: 409 });
  }

  const embrion = await prisma.embrion.create({
    data: {
      ...parsed.data,
      fechaProduccion: new Date(parsed.data.fechaProduccion),
    },
  });
  return NextResponse.json(embrion, { status: 201 });
}
