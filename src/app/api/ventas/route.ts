import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { CategoriaAnimal, EstatusVenta, Sexo, CalidadGenetica } from '@prisma/client';

// PÚBLICO (sin auth) — solo animales DISPONIBLES o RESERVADOS
const filtrosSchema = z.object({
  raza: z.string().optional(),
  categoria: z.nativeEnum(CategoriaAnimal).optional(),
  sexo: z.nativeEnum(Sexo).optional(),
  calidad: z.nativeEnum(CalidadGenetica).optional(),
  precioMin: z.coerce.number().nonnegative().optional(),
  precioMax: z.coerce.number().nonnegative().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = filtrosSchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Parámetros inválidos' }, { status: 400 });
  }
  const f = parsed.data;

  const animales = await prisma.animal.findMany({
    where: {
      activo: true,
      estatusVenta: { in: [EstatusVenta.DISPONIBLE, EstatusVenta.RESERVADO] },
      ...(f.raza ? { razaId: f.raza } : {}),
      ...(f.categoria ? { categoria: f.categoria } : {}),
      ...(f.sexo ? { sexo: f.sexo } : {}),
      ...(f.calidad ? { calidadGenetica: f.calidad } : {}),
      ...(f.precioMin || f.precioMax
        ? {
            precioVenta: {
              ...(f.precioMin ? { gte: f.precioMin } : {}),
              ...(f.precioMax ? { lte: f.precioMax } : {}),
            },
          }
        : {}),
    },
    select: {
      id: true,
      arete: true,
      nombre: true,
      sexo: true,
      categoria: true,
      fechaNacimiento: true,
      calidadGenetica: true,
      registroGenealogico: true,
      precioVenta: true,
      pesoActual: true,
      fotoPrincipal: true,
      observaciones: true,
      estatusVenta: true,
      raza: { select: { id: true, nombre: true } },
      lineaGenetica: { select: { id: true, nombre: true } },
    },
    orderBy: { precioVenta: 'desc' },
  });

  return NextResponse.json(animales);
}
