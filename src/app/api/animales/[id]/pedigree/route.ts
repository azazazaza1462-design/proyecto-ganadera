import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

type Ctx = { params: Promise<{ id: string }> };

async function cargarAncestro(id: string | null, generaciones: number): Promise<unknown> {
  if (!id || generaciones === 0) return null;
  const a = await prisma.animal.findUnique({
    where: { id },
    include: { raza: true, lineaGenetica: true },
  });
  if (!a) return null;
  const [padre, madre] = await Promise.all([
    cargarAncestro(a.padreId, generaciones - 1),
    cargarAncestro(a.madreId, generaciones - 1),
  ]);
  return {
    id: a.id,
    arete: a.arete,
    nombre: a.nombre,
    sexo: a.sexo,
    raza: a.raza,
    lineaGenetica: a.lineaGenetica,
    calidadGenetica: a.calidadGenetica,
    registroGenealogico: a.registroGenealogico,
    padre,
    madre,
  };
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const guard = await requirePermiso('animales', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { id } = await ctx.params;

  const arbol = await cargarAncestro(id, 3);
  if (!arbol) {
    return NextResponse.json({ error: 'Animal no encontrado' }, { status: 404 });
  }
  return NextResponse.json(arbol);
}
