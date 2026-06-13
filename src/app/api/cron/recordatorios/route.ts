import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calcularRecordatorios } from '@/lib/recordatorios';
import { canalesActivos, enviarPorCanal, type Destinatarios } from '@/lib/notificaciones';
import { etiquetaTipoEvento } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// Endpoint máquina-a-máquina: lo dispara el cron (sidecar de Docker, Programador
// de tareas, o curl manual). NO usa sesión de usuario — se protege con CRON_SECRET.
// Es idempotente: correrlo varias veces al día no duplica avisos (dedup por
// evento+hito+canal); los envíos FALLIDOS sí se reintentan en la siguiente corrida.

function normalizarTelefono(tel: string): string {
  return tel.replace(/\D/g, '');
}

export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET no está configurado en el servidor' }, { status: 500 });
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const hoy = new Date();
  // Ventana de interés: atrasados (hasta 60 días hacia atrás) y próximos 8 días
  // (suficiente para el hito más anticipado, "7d").
  const desde = new Date(hoy);
  desde.setDate(desde.getDate() - 60);
  const hasta = new Date(hoy);
  hasta.setDate(hasta.getDate() + 8);
  hasta.setHours(23, 59, 59, 999);

  const eventos = await prisma.evento.findMany({
    where: { completado: false, fechaProgramada: { gte: desde, lte: hasta } },
    include: { animal: { select: { arete: true, nombre: true } } },
  });

  const candidatos = calcularRecordatorios(eventos, hoy);
  const canales = canalesActivos();

  if (candidatos.length === 0) {
    return NextResponse.json({ evaluados: eventos.length, candidatos: 0, enviados: 0, fallidos: 0, canales });
  }

  // Dedup: solo bloquean los que ya se ENVIARON; los FALLIDOS se reintentan.
  const yaEnviados = await prisma.recordatorio.findMany({
    where: { eventoId: { in: candidatos.map((c) => c.eventoId) }, estado: 'ENVIADO' },
    select: { eventoId: true, hito: true, canal: true },
  });
  const enviadosSet = new Set(yaEnviados.map((r) => `${r.eventoId}|${r.hito}|${r.canal}`));

  // Destinatarios: usuarios activos con rol ADMIN o VETERINARIO, más los
  // números extra de RECORDATORIOS_WHATSAPP (separados por coma).
  const usuarios = await prisma.usuario.findMany({
    where: { activo: true, rol: { in: ['ADMIN', 'VETERINARIO'] } },
    select: { email: true, telefono: true },
  });
  const destinatarios: Destinatarios = {
    email: usuarios.map((u) => u.email).filter(Boolean),
    whatsapp: Array.from(
      new Set(
        [
          ...usuarios.map((u) => u.telefono).filter((t): t is string => !!t),
          ...(process.env.RECORDATORIOS_WHATSAPP ?? '').split(','),
        ]
          .map((t) => normalizarTelefono(t))
          .filter(Boolean),
      ),
    ),
  };

  let enviados = 0;
  let fallidos = 0;
  const detalles: Array<{ eventoId: string; hito: string; canal: string; ok: boolean }> = [];

  for (const c of candidatos) {
    const asunto = `Recordatorio: ${etiquetaTipoEvento[c.tipo] ?? c.tipo}`;

    for (const canal of canales) {
      if (enviadosSet.has(`${c.eventoId}|${c.hito}|${canal}`)) continue;

      const resultados = await enviarPorCanal(canal, c.mensaje, asunto, destinatarios);
      const ok = resultados.some((r) => r.ok);
      const errores =
        resultados
          .filter((r) => !r.ok)
          .map((r) => `${r.destino}: ${r.error}`)
          .join(' | ') || null;

      await prisma.recordatorio.upsert({
        where: { eventoId_hito_canal: { eventoId: c.eventoId, hito: c.hito, canal } },
        create: {
          eventoId: c.eventoId,
          hito: c.hito,
          canal,
          estado: ok ? 'ENVIADO' : 'FALLIDO',
          destino: resultados.map((r) => r.destino).join(', '),
          mensaje: c.mensaje,
          error: errores,
        },
        update: {
          estado: ok ? 'ENVIADO' : 'FALLIDO',
          destino: resultados.map((r) => r.destino).join(', '),
          error: errores,
        },
      });

      if (ok) enviados += 1;
      else fallidos += 1;
      detalles.push({ eventoId: c.eventoId, hito: c.hito, canal, ok });
    }
  }

  return NextResponse.json({
    evaluados: eventos.length,
    candidatos: candidatos.length,
    enviados,
    fallidos,
    canales,
    detalles,
  });
}
