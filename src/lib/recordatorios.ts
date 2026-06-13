// Motor de recordatorios — lógica PURA (sin DB ni red), para que sea testeable.
// Dado un conjunto de eventos no completados y la fecha de "hoy", decide qué
// avisos tocan y arma el mensaje en español. La persistencia y el envío viven
// en el endpoint /api/cron/recordatorios y en src/lib/notificaciones.

import { differenceInCalendarDays } from 'date-fns';
import { etiquetaTipoEvento, formatearFechaCorta } from './utils';

// Un "hito" es un momento en el que se avisa, relativo a la fecha del evento.
// "7d" = 7 días antes, "0d" = el mismo día, "atrasado" = ya pasó sin completarse.
export type Hito = '7d' | '3d' | '1d' | '0d' | 'atrasado';

// Cuántos avisos previos manda cada tipo de evento. Los más críticos
// (parto) avisan con más anticipación. El resto usa HITOS_DEFAULT.
export const HITOS_POR_TIPO: Record<string, Hito[]> = {
  PARTO: ['7d', '1d', '0d'],
  DIAGNOSTICO_GESTACION: ['3d', '0d'],
  VACUNACION: ['3d', '0d'],
  DESPARASITACION: ['3d', '0d'],
  TRANSFERENCIA_EMBRION: ['1d', '0d'],
  SINCRONIZACION: ['1d', '0d'],
};

export const HITOS_DEFAULT: Hito[] = ['1d', '0d'];

const OFFSET_DIAS: Record<Exclude<Hito, 'atrasado'>, number> = {
  '7d': 7,
  '3d': 3,
  '1d': 1,
  '0d': 0,
};

export interface EventoParaRecordatorio {
  id: string;
  tipo: string;
  fechaProgramada: Date;
  completado: boolean;
  observaciones?: string | null;
  animal: { arete: string; nombre?: string | null };
}

export interface RecordatorioPendiente {
  eventoId: string;
  hito: Hito;
  tipo: string;
  fechaProgramada: Date;
  mensaje: string;
}

export function hitosDeTipo(tipo: string): Hito[] {
  return HITOS_POR_TIPO[tipo] ?? HITOS_DEFAULT;
}

function nombreAnimal(a: { arete: string; nombre?: string | null }): string {
  return a.nombre ? `${a.nombre} (${a.arete})` : a.arete;
}

export function frasePlazo(hito: Hito): string {
  switch (hito) {
    case '0d':
      return 'es HOY';
    case '1d':
      return 'es MAÑANA';
    case '3d':
      return 'es en 3 días';
    case '7d':
      return 'es en 7 días';
    case 'atrasado':
      return 'está ATRASADO';
  }
}

export function construirMensaje(e: EventoParaRecordatorio, hito: Hito): string {
  const tipo = etiquetaTipoEvento[e.tipo] ?? e.tipo;
  const lineas = [
    '🐄 Recordatorio de rancho',
    '',
    `${tipo} — ${frasePlazo(hito)}`,
    `Animal: ${nombreAnimal(e.animal)}`,
    `Fecha programada: ${formatearFechaCorta(e.fechaProgramada)}`,
  ];
  if (e.observaciones) lineas.push(`Nota: ${e.observaciones}`);
  return lineas.join('\n');
}

/**
 * Decide qué recordatorios tocan HOY. Para cada evento no completado:
 *  - si ya pasó su fecha → hito "atrasado"
 *  - si faltan exactamente N días y N es uno de los hitos del tipo → ese hito
 * Devuelve a lo más un hito por evento por día. El dedup entre días lo da la
 * restricción única (eventoId, hito, canal) de la tabla Recordatorio.
 */
export function calcularRecordatorios(
  eventos: EventoParaRecordatorio[],
  hoy: Date,
): RecordatorioPendiente[] {
  const pendientes: RecordatorioPendiente[] = [];

  for (const e of eventos) {
    if (e.completado) continue;

    const dias = differenceInCalendarDays(e.fechaProgramada, hoy);
    let hito: Hito | null = null;

    if (dias < 0) {
      hito = 'atrasado';
    } else {
      const match = hitosDeTipo(e.tipo).find((h) => OFFSET_DIAS[h as Exclude<Hito, 'atrasado'>] === dias);
      if (match) hito = match;
    }

    if (!hito) continue;

    pendientes.push({
      eventoId: e.id,
      hito,
      tipo: e.tipo,
      fechaProgramada: e.fechaProgramada,
      mensaje: construirMensaje(e, hito),
    });
  }

  return pendientes;
}
