import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';
import { Sexo, CategoriaAnimal, EstatusReproductivo, EstatusVenta, CalidadGenetica } from '@prisma/client';
import { generarEventosFuturos } from '@/lib/eventos-generator';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const guard = await requirePermiso('animales', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { id } = await ctx.params;

  const animal = await prisma.animal.findUnique({
    where: { id },
    include: {
      raza: true,
      lineaGenetica: true,
      padre: { include: { raza: true } },
      madre: { include: { raza: true } },
      eventos: {
        orderBy: { fechaProgramada: 'desc' },
        include: { embrion: true, receptora: true },
      },
      tratamientos: { orderBy: { fechaAplicacion: 'desc' } },
      pesajes: { orderBy: { fecha: 'asc' } },
      embrionesProducidos: true,
    },
  });

  if (!animal) {
    return NextResponse.json({ error: 'Animal no encontrado' }, { status: 404 });
  }

  // Empleado no debería ver costos en tratamientos. Sanitizar:
  if (guard.session?.user.rol === 'EMPLEADO') {
    return NextResponse.json({
      ...animal,
      precioVenta: null,
      tratamientos: [],
    });
  }

  return NextResponse.json(animal);
}

const editarAnimalSchema = z.object({
  nombre: z.string().optional().nullable(),
  sexo: z.nativeEnum(Sexo).optional(),
  categoria: z.nativeEnum(CategoriaAnimal).optional(),
  fechaNacimiento: z.string().datetime().optional().nullable(),
  razaId: z.string().optional(),
  porcentajeRaza: z.number().min(0).max(100).optional().nullable(),
  lineaGeneticaId: z.string().optional().nullable(),
  calidadGenetica: z.nativeEnum(CalidadGenetica).optional(),
  registroGenealogico: z.string().optional().nullable(),
  pedigreeUrl: z.string().url().optional().nullable(),
  padreId: z.string().optional().nullable(),
  madreId: z.string().optional().nullable(),
  estatusReproductivo: z.nativeEnum(EstatusReproductivo).optional(),
  estatusVenta: z.nativeEnum(EstatusVenta).optional(),
  precioVenta: z.number().nonnegative().optional().nullable(),
  ubicacion: z.string().optional().nullable(),
  pesoActual: z.number().nonnegative().optional().nullable(),
  condicionCorporal: z.number().min(1).max(5).optional().nullable(),
  fotoPrincipal: z.string().optional().nullable(),
  fotos: z.array(z.string()).optional(),
  videoUrl: z.string().url().optional().nullable(),
  observaciones: z.string().optional().nullable(),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const guard = await requirePermiso('animales', 'editar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { id } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const parsed = editarAnimalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const previo = await prisma.animal.findUnique({ where: { id } });
  if (!previo) {
    return NextResponse.json({ error: 'Animal no encontrado' }, { status: 404 });
  }

  // EMPLEADO no puede modificar precioVenta ni estatusVenta
  if (guard.session?.user.rol === 'EMPLEADO') {
    delete (data as Record<string, unknown>).precioVenta;
    delete (data as Record<string, unknown>).estatusVenta;
  }

  const animal = await prisma.animal.update({
    where: { id },
    data: {
      ...data,
      fechaNacimiento: data.fechaNacimiento ? new Date(data.fechaNacimiento) : undefined,
    },
    include: { raza: true, lineaGenetica: true },
  });

  // Si cambió el estatus reproductivo → generar eventos futuros
  if (data.estatusReproductivo && data.estatusReproductivo !== previo.estatusReproductivo) {
    await generarEventosFuturos(
      animal.id,
      data.estatusReproductivo,
      new Date(),
      guard.session?.user.id
    );
  }

  return NextResponse.json(animal);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const guard = await requirePermiso('animales', 'eliminar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { id } = await ctx.params;

  const existe = await prisma.animal.findUnique({ where: { id } });
  if (!existe) {
    return NextResponse.json({ error: 'Animal no encontrado' }, { status: 404 });
  }

  // Borrado lógico
  await prisma.animal.update({
    where: { id },
    data: { activo: false },
  });

  return NextResponse.json({ ok: true });
}
