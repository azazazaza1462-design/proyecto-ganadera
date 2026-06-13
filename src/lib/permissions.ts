import type { Rol } from '@prisma/client';
import { auth } from './auth';

/**
 * Matriz de permisos por rol y recurso.
 * - true  = permitido
 * - false = denegado
 */
export const permisos = {
  ADMIN: {
    animales: { ver: true, crear: true, editar: true, eliminar: true },
    razas: { ver: true, crear: true, editar: true, eliminar: true },
    lineasGeneticas: { ver: true, crear: true, editar: true, eliminar: true },
    embriones: { ver: true, crear: true, editar: true, eliminar: true },
    eventos: { ver: true, crear: true, editar: true, eliminar: true, completar: true },
    tratamientos: { ver: true, crear: true, editar: true, eliminar: true },
    pesajes: { ver: true, crear: true, editar: true, eliminar: true },
    ventas: { ver: true, crear: true, editar: true, eliminar: true },
    costos: { ver: true },
    reportes: { ver: true },
    usuarios: { ver: true, crear: true, editar: true, eliminar: true },
    configuracion: { ver: true, editar: true },
  },
  EMPLEADO: {
    animales: { ver: true, crear: true, editar: true, eliminar: false },
    razas: { ver: true, crear: false, editar: false, eliminar: false },
    lineasGeneticas: { ver: true, crear: false, editar: false, eliminar: false },
    embriones: { ver: true, crear: false, editar: false, eliminar: false },
    eventos: { ver: true, crear: true, editar: true, eliminar: false, completar: true },
    tratamientos: { ver: false, crear: false, editar: false, eliminar: false },
    pesajes: { ver: true, crear: true, editar: true, eliminar: false },
    ventas: { ver: false, crear: false, editar: false, eliminar: false },
    costos: { ver: false },
    reportes: { ver: false },
    usuarios: { ver: false, crear: false, editar: false, eliminar: false },
    configuracion: { ver: false, editar: false },
  },
  VETERINARIO: {
    animales: { ver: true, crear: false, editar: true, eliminar: false },
    razas: { ver: true, crear: false, editar: false, eliminar: false },
    lineasGeneticas: { ver: true, crear: false, editar: false, eliminar: false },
    embriones: { ver: true, crear: true, editar: true, eliminar: false },
    eventos: { ver: true, crear: true, editar: true, eliminar: false, completar: true },
    tratamientos: { ver: true, crear: true, editar: true, eliminar: false },
    pesajes: { ver: true, crear: true, editar: true, eliminar: false },
    ventas: { ver: false, crear: false, editar: false, eliminar: false },
    costos: { ver: false },
    reportes: { ver: false },
    usuarios: { ver: false, crear: false, editar: false, eliminar: false },
    configuracion: { ver: false, editar: false },
  },
} as const;

export type Recurso = keyof typeof permisos['ADMIN'];
export type Accion<R extends Recurso> = keyof typeof permisos['ADMIN'][R];

export function puede<R extends Recurso>(
  rol: Rol,
  recurso: R,
  accion: Accion<R>
): boolean {
  const permisosRol = permisos[rol];
  if (!permisosRol) return false;
  const permisosRecurso = permisosRol[recurso] as Record<string, boolean>;
  if (!permisosRecurso) return false;
  return permisosRecurso[accion as string] === true;
}

/**
 * Helper para usar en API routes.
 * Devuelve la sesión si tiene permiso, o null si no.
 */
export async function requirePermiso<R extends Recurso>(
  recurso: R,
  accion: Accion<R>
) {
  const session = await auth();
  if (!session?.user) {
    return { autorizado: false, session: null, motivo: 'NO_AUTENTICADO' as const };
  }
  if (!puede(session.user.rol, recurso, accion)) {
    return { autorizado: false, session, motivo: 'SIN_PERMISO' as const };
  }
  return { autorizado: true, session, motivo: null };
}

/**
 * Devuelve la respuesta JSON estándar para errores de permiso.
 */
export function respuestaSinPermiso(motivo: 'NO_AUTENTICADO' | 'SIN_PERMISO') {
  if (motivo === 'NO_AUTENTICADO') {
    return Response.json({ error: 'No autenticado' }, { status: 401 });
  }
  return Response.json({ error: 'Sin permiso para esta acción' }, { status: 403 });
}

/**
 * Rutas de admin a las que cada rol tiene acceso (para middleware).
 */
export const rutasAdminPorRol: Record<Rol, string[] | 'TODAS'> = {
  ADMIN: 'TODAS',
  EMPLEADO: [
    '/dashboard',
    '/animales',
    '/eventos',
    '/pesajes',
    '/embriones',
    '/razas',
    '/lineas-geneticas',
  ],
  VETERINARIO: [
    '/dashboard',
    '/animales',
    '/eventos',
    '/tratamientos',
    '/pesajes',
    '/embriones',
    '/razas',
    '/lineas-geneticas',
  ],
};

export function rolPuedeAccederRuta(rol: Rol, ruta: string): boolean {
  const rutas = rutasAdminPorRol[rol];
  if (rutas === 'TODAS') return true;
  return rutas.some((r) => ruta === r || ruta.startsWith(r + '/'));
}
