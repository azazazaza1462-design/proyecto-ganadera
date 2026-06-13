import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ====== Fechas ======

export function formatearFecha(fecha: Date | string | null | undefined): string {
  if (!fecha) return '—';
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return format(d, "d 'de' MMMM 'de' yyyy", { locale: es });
}

export function formatearFechaCorta(fecha: Date | string | null | undefined): string {
  if (!fecha) return '—';
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return format(d, 'dd/MM/yyyy', { locale: es });
}

export function formatearFechaHora(fecha: Date | string | null | undefined): string {
  if (!fecha) return '—';
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return format(d, "d MMM yyyy, HH:mm", { locale: es });
}

export function fechaRelativa(fecha: Date | string | null | undefined): string {
  if (!fecha) return '—';
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return formatDistanceToNow(d, { locale: es, addSuffix: true });
}

export function diasEntre(desde: Date | string, hasta: Date | string = new Date()): number {
  const a = typeof desde === 'string' ? new Date(desde) : desde;
  const b = typeof hasta === 'string' ? new Date(hasta) : hasta;
  return differenceInDays(b, a);
}

export function calcularEdad(fechaNacimiento: Date | string | null | undefined): string {
  if (!fechaNacimiento) return '—';
  const dias = diasEntre(fechaNacimiento);
  if (dias < 30) return `${dias} días`;
  const meses = Math.floor(dias / 30);
  if (meses < 24) return `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  const anos = Math.floor(dias / 365);
  const mesesRest = Math.floor((dias % 365) / 30);
  return mesesRest > 0 ? `${anos} años ${mesesRest} m` : `${anos} años`;
}

// ====== Moneda ======

export function formatearMoneda(valor: number | string | null | undefined): string {
  if (valor === null || valor === undefined) return '—';
  const num = typeof valor === 'string' ? parseFloat(valor) : valor;
  if (isNaN(num)) return '—';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatearNumero(valor: number | null | undefined, decimales = 0): string {
  if (valor === null || valor === undefined) return '—';
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(valor);
}

// ====== Etiquetas y badges ======

export const etiquetaCategoria: Record<string, string> = {
  DONADORA: 'Donadora',
  RECEPTORA: 'Receptora',
  SEMENTAL: 'Semental',
  CRIA: 'Cría',
  NOVILLA: 'Novilla',
  ENGORDA: 'Engorda',
};

export const etiquetaEstatusReproductivo: Record<string, string> = {
  VACIA: 'Vacía',
  EN_SINCRONIZACION: 'En sincronización',
  TRANSFERIDA: 'Transferida',
  PRENADA_CONFIRMADA: 'Preñada confirmada',
  GESTACION_TEMPRANA: 'Gestación temprana',
  GESTACION_MEDIA: 'Gestación media',
  GESTACION_TARDIA: 'Gestación tardía',
  PROXIMA_PARTO: 'Próxima al parto',
  LACTANDO: 'Lactando',
  DESCANSO: 'Descanso',
  DESCARTADA: 'Descartada',
};

export const etiquetaEstatusVenta: Record<string, string> = {
  NO_DISPONIBLE: 'No disponible',
  DISPONIBLE: 'Disponible',
  RESERVADO: 'Reservado',
  VENDIDO: 'Vendido',
};

export const etiquetaCalidad: Record<string, string> = {
  ELITE: 'Élite',
  ALTA: 'Alta',
  MEDIA: 'Media',
  COMERCIAL: 'Comercial',
};

export const etiquetaTipoEvento: Record<string, string> = {
  SINCRONIZACION: 'Sincronización',
  TRANSFERENCIA_EMBRION: 'Transferencia de embrión',
  DIAGNOSTICO_GESTACION: 'Diagnóstico de gestación',
  VACUNACION: 'Vacunación',
  DESPARASITACION: 'Desparasitación',
  PARTO: 'Parto',
  ABORTO: 'Aborto',
  PESAJE: 'Pesaje',
  CONDICION_CORPORAL: 'Condición corporal',
  TRATAMIENTO: 'Tratamiento',
  REVISION_GENERAL: 'Revisión general',
};

export const etiquetaSexo: Record<string, string> = {
  MACHO: 'Macho',
  HEMBRA: 'Hembra',
};

export const etiquetaRol: Record<string, string> = {
  ADMIN: 'Administrador',
  EMPLEADO: 'Empleado',
  VETERINARIO: 'Veterinario',
};

// Colores para badges (clases Tailwind)
export function colorEstatusReproductivo(estatus: string): string {
  const map: Record<string, string> = {
    VACIA: 'bg-slate-100 text-slate-700',
    EN_SINCRONIZACION: 'bg-amber-100 text-amber-800',
    TRANSFERIDA: 'bg-purple-100 text-purple-800',
    PRENADA_CONFIRMADA: 'bg-emerald-100 text-emerald-800',
    GESTACION_TEMPRANA: 'bg-emerald-100 text-emerald-800',
    GESTACION_MEDIA: 'bg-emerald-200 text-emerald-900',
    GESTACION_TARDIA: 'bg-emerald-300 text-emerald-900',
    PROXIMA_PARTO: 'bg-orange-200 text-orange-900',
    LACTANDO: 'bg-blue-100 text-blue-800',
    DESCANSO: 'bg-gray-100 text-gray-700',
    DESCARTADA: 'bg-red-100 text-red-700',
  };
  return map[estatus] ?? 'bg-slate-100 text-slate-700';
}

export function colorCalidad(calidad: string): string {
  const map: Record<string, string> = {
    ELITE: 'bg-rancho-oro text-rancho-carbon',
    ALTA: 'bg-emerald-200 text-emerald-900',
    MEDIA: 'bg-slate-200 text-slate-800',
    COMERCIAL: 'bg-stone-200 text-stone-700',
  };
  return map[calidad] ?? 'bg-slate-100 text-slate-700';
}

export function colorEstatusVenta(estatus: string): string {
  const map: Record<string, string> = {
    NO_DISPONIBLE: 'bg-slate-100 text-slate-600',
    DISPONIBLE: 'bg-green-100 text-green-800',
    RESERVADO: 'bg-yellow-100 text-yellow-800',
    VENDIDO: 'bg-zinc-300 text-zinc-700',
  };
  return map[estatus] ?? 'bg-slate-100 text-slate-700';
}
