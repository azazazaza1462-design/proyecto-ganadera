import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';
import { Sexo, CategoriaAnimal, EstatusReproductivo, EstatusVenta, CalidadGenetica } from '@prisma/client';

const filtrosSchema = z.object({
  raza: z.string().optional(),
  categoria: z.nativeEnum(CategoriaAnimal).optional(),
  estatus: z.nativeEnum(EstatusReproductivo).optional(),
  estatusVenta: z.nativeEnum(EstatusVenta).optional(),
  ubicacion: z.string().optional(),
  calidad: z.nativeEnum(CalidadGenetica).optional(),
  q: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const guard = await requirePermiso('animales', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { searchParams } = new URL(req.url);
  const params = filtrosSchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!params.success) {
    return NextResponse.json({ error: 'Parámetros inválidos', detalles: params.error.flatten() }, { status: 400 });
  }
  const f = params.data;

  const animales = await prisma.animal.findMany({
    where: {
      activo: true,
      ...(f.raza ? { razaId: f.raza } : {}),
      ...(f.categoria ? { categoria: f.categoria } : {}),
      ...(f.estatus ? { estatusReproductivo: f.estatus } : {}),
      ...(f.estatusVenta ? { estatusVenta: f.estatusVenta } : {}),
      ...(f.ubicacion ? { ubicacion: { contains: f.ubicacion, mode: 'insensitive' } } : {}),
      ...(f.calidad ? { calidadGenetica: f.calidad } : {}),
      ...(f.q
        ? {
            OR: [
              { arete: { contains: f.q, mode: 'insensitive' as const } },
              { nombre: { contains: f.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    },
    include: {
      raza: true,
      lineaGenetica: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(animales);
}

const crearAnimalSchema = z.object({
  arete: z.string().min(1, 'Arete requerido'),
  nombre: z.string().optional(),
  sexo: z.nativeEnum(Sexo),
  categoria: z.nativeEnum(CategoriaAnimal),
  fechaNacimiento: z.string().datetime().optional().nullable(),
  razaId: z.string().min(1, 'Raza requerida'),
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

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('animales', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const parsed = crearAnimalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const existente = await prisma.animal.findUnique({ where: { arete: data.arete } });
  if (existente) {
    return NextResponse.json({ error: 'Ya existe un animal con ese arete' }, { status: 409 });
  }

  const animal = await prisma.animal.create({
    data: {
      arete: data.arete,
      nombre: data.nombre ?? null,
      sexo: data.sexo,
      categoria: data.categoria,
      fechaNacimiento: data.fechaNacimiento ? new Date(data.fechaNacimiento) : null,
      razaId: data.razaId,
      porcentajeRaza: data.porcentajeRaza ?? 100,
      lineaGeneticaId: data.lineaGeneticaId ?? null,
      calidadGenetica: data.calidadGenetica ?? 'MEDIA',
      registroGenealogico: data.registroGenealogico ?? null,
      pedigreeUrl: data.pedigreeUrl ?? null,
      padreId: data.padreId ?? null,
      madreId: data.madreId ?? null,
      estatusReproductivo: data.estatusReproductivo ?? 'VACIA',
      estatusVenta: data.estatusVenta ?? 'NO_DISPONIBLE',
      precioVenta: data.precioVenta ?? null,
      ubicacion: data.ubicacion ?? null,
      pesoActual: data.pesoActual ?? null,
      condicionCorporal: data.condicionCorporal ?? null,
      fotoPrincipal: data.fotoPrincipal ?? null,
      fotos: data.fotos ?? [],
      videoUrl: data.videoUrl ?? null,
      observaciones: data.observaciones ?? null,
    },
    include: { raza: true, lineaGenetica: true },
  });

  return NextResponse.json(animal, { status: 201 });
}
