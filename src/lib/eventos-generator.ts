import { prisma } from './prisma';
import { EstatusReproductivo, TipoEvento, type Animal } from '@prisma/client';

/**
 * Genera eventos futuros automáticamente cuando cambia el estatus reproductivo.
 *
 * Reglas:
 *  - TRANSFERIDA           → Diagnóstico de gestación a +30 días.
 *  - PRENADA_CONFIRMADA    → Reconfirmación a +60d, vacuna pre-parto +210d,
 *                            revisión final +270d, parto esperado +280d.
 *  - PARTO (→ LACTANDO)    → Revisión post-parto a +7d, descanso reproductivo
 *                            programado a +60d.
 */
export async function generarEventosFuturos(
  animalId: string,
  nuevoEstatus: EstatusReproductivo,
  fechaBase: Date = new Date(),
  creadoPorId?: string
): Promise<void> {
  const eventosACrear: Array<{
    tipo: TipoEvento;
    diasOffset: number;
    observaciones: string;
  }> = [];

  switch (nuevoEstatus) {
    case EstatusReproductivo.TRANSFERIDA:
      eventosACrear.push({
        tipo: TipoEvento.DIAGNOSTICO_GESTACION,
        diasOffset: 30,
        observaciones: 'Auto-generado: diagnóstico de gestación 30 días post-transferencia.',
      });
      break;

    case EstatusReproductivo.PRENADA_CONFIRMADA:
      eventosACrear.push(
        {
          tipo: TipoEvento.DIAGNOSTICO_GESTACION,
          diasOffset: 60,
          observaciones: 'Auto-generado: reconfirmación de gestación a 60 días.',
        },
        {
          tipo: TipoEvento.VACUNACION,
          diasOffset: 210,
          observaciones: 'Auto-generado: vacunación pre-parto (~70 días antes del parto).',
        },
        {
          tipo: TipoEvento.REVISION_GENERAL,
          diasOffset: 270,
          observaciones: 'Auto-generado: revisión final pre-parto.',
        },
        {
          tipo: TipoEvento.PARTO,
          diasOffset: 280,
          observaciones: 'Auto-generado: parto esperado (gestación ~280 días).',
        }
      );
      break;

    case EstatusReproductivo.LACTANDO:
      eventosACrear.push(
        {
          tipo: TipoEvento.REVISION_GENERAL,
          diasOffset: 7,
          observaciones: 'Auto-generado: revisión post-parto a 7 días.',
        },
        {
          tipo: TipoEvento.REVISION_GENERAL,
          diasOffset: 60,
          observaciones: 'Auto-generado: evaluación inicio de descanso reproductivo.',
        }
      );
      break;

    default:
      return;
  }

  await Promise.all(
    eventosACrear.map((e) => {
      const fechaProgramada = new Date(fechaBase);
      fechaProgramada.setDate(fechaProgramada.getDate() + e.diasOffset);
      return prisma.evento.create({
        data: {
          animalId,
          tipo: e.tipo,
          fechaProgramada,
          observaciones: e.observaciones,
          creadoPorId,
        },
      });
    })
  );
}

/**
 * Avanza el estatus reproductivo según tiempo transcurrido desde la
 * última transferencia o parto. Útil para correr en cron o al consultar.
 *
 *   PRENADA_CONFIRMADA    →   0-90  d  → GESTACION_TEMPRANA
 *                            90-200 d  → GESTACION_MEDIA
 *                           200-260 d  → GESTACION_TARDIA
 *                              260+ d  → PROXIMA_PARTO
 */
export async function avanzarEstatusGestacion(animal: Pick<Animal, 'id' | 'estatusReproductivo'>): Promise<void> {
  const estatusGestacionales = new Set<EstatusReproductivo>([
    EstatusReproductivo.PRENADA_CONFIRMADA,
    EstatusReproductivo.GESTACION_TEMPRANA,
    EstatusReproductivo.GESTACION_MEDIA,
    EstatusReproductivo.GESTACION_TARDIA,
  ]);

  if (!estatusGestacionales.has(animal.estatusReproductivo)) return;

  const ultimaTrans = await prisma.evento.findFirst({
    where: {
      animalId: animal.id,
      tipo: TipoEvento.TRANSFERENCIA_EMBRION,
      completado: true,
    },
    orderBy: { fechaRealizada: 'desc' },
  });

  const fechaRef = ultimaTrans?.fechaRealizada;
  if (!fechaRef) return;

  const dias = Math.floor((Date.now() - fechaRef.getTime()) / (1000 * 60 * 60 * 24));
  let nuevoEstatus: EstatusReproductivo | null = null;

  if (dias >= 260) nuevoEstatus = EstatusReproductivo.PROXIMA_PARTO;
  else if (dias >= 200) nuevoEstatus = EstatusReproductivo.GESTACION_TARDIA;
  else if (dias >= 90) nuevoEstatus = EstatusReproductivo.GESTACION_MEDIA;
  else if (dias >= 30) nuevoEstatus = EstatusReproductivo.GESTACION_TEMPRANA;

  if (nuevoEstatus && nuevoEstatus !== animal.estatusReproductivo) {
    await prisma.animal.update({
      where: { id: animal.id },
      data: { estatusReproductivo: nuevoEstatus },
    });
  }
}
