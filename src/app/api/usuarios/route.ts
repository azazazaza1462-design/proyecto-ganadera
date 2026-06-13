import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';
import { Rol } from '@prisma/client';

export async function GET() {
  const guard = await requirePermiso('usuarios', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const usuarios = await prisma.usuario.findMany({
    select: { id: true, email: true, nombre: true, rol: true, activo: true, telefono: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(usuarios);
}

const crearUsuarioSchema = z.object({
  email: z.string().email(),
  nombre: z.string().min(1),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  rol: z.nativeEnum(Rol),
  telefono: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const guard = await requirePermiso('usuarios', 'crear');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = crearUsuarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const existe = await prisma.usuario.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (existe) {
    return NextResponse.json({ error: 'Ya existe un usuario con ese email' }, { status: 409 });
  }

  const hash = await bcrypt.hash(parsed.data.password, 10);
  const usuario = await prisma.usuario.create({
    data: {
      email: parsed.data.email.toLowerCase(),
      nombre: parsed.data.nombre,
      password: hash,
      rol: parsed.data.rol,
      telefono: parsed.data.telefono,
    },
    select: { id: true, email: true, nombre: true, rol: true, activo: true },
  });
  return NextResponse.json(usuario, { status: 201 });
}

const editarUsuarioSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1).optional(),
  rol: z.nativeEnum(Rol).optional(),
  activo: z.boolean().optional(),
  telefono: z.string().optional().nullable(),
  password: z.string().min(6).optional(),
});

export async function PATCH(req: NextRequest) {
  const guard = await requirePermiso('usuarios', 'editar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const body = await req.json().catch(() => null);
  const parsed = editarUsuarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Datos inválidos', detalles: parsed.error.flatten() }, { status: 400 });
  }

  const { id, password, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (password) data.password = await bcrypt.hash(password, 10);

  const usuario = await prisma.usuario.update({
    where: { id },
    data,
    select: { id: true, email: true, nombre: true, rol: true, activo: true },
  });
  return NextResponse.json(usuario);
}

export async function DELETE(req: NextRequest) {
  const guard = await requirePermiso('usuarios', 'eliminar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Falta id' }, { status: 400 });

  // Borrado lógico (desactivar)
  await prisma.usuario.update({ where: { id }, data: { activo: false } });
  return NextResponse.json({ ok: true });
}
