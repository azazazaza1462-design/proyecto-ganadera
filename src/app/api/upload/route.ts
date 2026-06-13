import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function POST(req: NextRequest) {
  // Permiso "animales.editar" cubre subir fotos
  const guard = await requirePermiso('animales', 'editar');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return NextResponse.json({ error: 'No se envió archivo' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const ext = path.extname(file.name) || '.jpg';
  const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;

  const dirPublico = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(dirPublico, { recursive: true });
  await writeFile(path.join(dirPublico, nombre), buffer);

  const url = `/uploads/${nombre}`;
  return NextResponse.json({ url });
}

export const config = {
  api: { bodyParser: false },
};
