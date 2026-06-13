import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  const guard = await requirePermiso('configuracion', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const config = await prisma.configuracionRancho.findFirst();
  return NextResponse.json(config);
}

const editarSchema = z.object({
  nombre: z.string().min(1),
  descripcion: z.string().optional().nullable(),
  historia: z.string().optional().nullable(),
  mision: z.string().optional().nullable(),
  direccion: z.string().optional().nullable(),
  telefono: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  whatsapp: z.string().optional().nullable(),
  facebook: z.string().optional().nullable(),
  instagram: z.string().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  heroImageUrl: z.string().optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  const guard = await requirePermiso('configuracion', 'editar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = editarSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const data = { ...parsed.data, email: parsed.data.email || null };

  const existente = await prisma.configuracionRancho.findFirst();
  const config = existente
    ? await prisma.configuracionRancho.update({ where: { id: existente.id }, data })
    : await prisma.configuracionRancho.create({ data });

  return NextResponse.json(config);
}
