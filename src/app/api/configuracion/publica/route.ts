import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const config = await prisma.configuracionRancho.findFirst({
    select: {
      nombre: true,
      descripcion: true,
      historia: true,
      mision: true,
      direccion: true,
      telefono: true,
      email: true,
      whatsapp: true,
      facebook: true,
      instagram: true,
      logoUrl: true,
      heroImageUrl: true,
    },
  });
  return NextResponse.json(config);
}
