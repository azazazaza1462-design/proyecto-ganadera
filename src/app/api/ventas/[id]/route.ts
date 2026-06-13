import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { EstatusVenta } from '@prisma/client';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;

  const animal = await prisma.animal.findFirst({
    where: {
      id,
      activo: true,
      estatusVenta: { in: [EstatusVenta.DISPONIBLE, EstatusVenta.RESERVADO] },
    },
    select: {
      id: true,
      arete: true,
      nombre: true,
      sexo: true,
      categoria: true,
      fechaNacimiento: true,
      porcentajeRaza: true,
      calidadGenetica: true,
      registroGenealogico: true,
      pedigreeUrl: true,
      precioVenta: true,
      pesoActual: true,
      fotoPrincipal: true,
      fotos: true,
      videoUrl: true,
      observaciones: true,
      estatusVenta: true,
      raza: true,
      lineaGenetica: true,
      padre: {
        select: {
          id: true,
          arete: true,
          nombre: true,
          calidadGenetica: true,
          registroGenealogico: true,
          raza: { select: { nombre: true } },
        },
      },
      madre: {
        select: {
          id: true,
          arete: true,
          nombre: true,
          calidadGenetica: true,
          registroGenealogico: true,
          raza: { select: { nombre: true } },
        },
      },
    },
  });

  if (!animal) {
    return NextResponse.json({ error: 'Animal no encontrado' }, { status: 404 });
  }
  return NextResponse.json(animal);
}
