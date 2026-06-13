'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';
import type { Rol } from '@prisma/client';
import {
  LayoutDashboard,
  Dna,
  Sprout,
  Snowflake,
  CalendarDays,
  Syringe,
  Banknote,
  BarChart3,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react';
import { CowIcon } from '@/components/icons';

type Item = { href: string; label: string; icon: LucideIcon | typeof CowIcon; roles: Rol[] };
type Grupo = { titulo: string; items: Item[] };

const ALL: Rol[] = ['ADMIN', 'EMPLEADO', 'VETERINARIO'];

const grupos: Grupo[] = [
  {
    titulo: 'Operación',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ALL },
      { href: '/animales', label: 'Animales', icon: CowIcon, roles: ALL },
      { href: '/eventos', label: 'Eventos', icon: CalendarDays, roles: ALL },
      { href: '/tratamientos', label: 'Tratamientos', icon: Syringe, roles: ['ADMIN', 'VETERINARIO'] },
    ],
  },
  {
    titulo: 'Genética',
    items: [
      { href: '/razas', label: 'Razas', icon: Dna, roles: ALL },
      { href: '/lineas-geneticas', label: 'Líneas genéticas', icon: Sprout, roles: ALL },
      { href: '/embriones', label: 'Embriones', icon: Snowflake, roles: ALL },
    ],
  },
  {
    titulo: 'Negocio',
    items: [
      { href: '/ventas', label: 'Ventas', icon: Banknote, roles: ['ADMIN'] },
      { href: '/reportes', label: 'Reportes', icon: BarChart3, roles: ['ADMIN'] },
    ],
  },
  {
    titulo: 'Sistema',
    items: [
      { href: '/usuarios', label: 'Usuarios', icon: Users, roles: ['ADMIN'] },
      { href: '/configuracion', label: 'Configuración', icon: Settings, roles: ['ADMIN'] },
    ],
  },
];

const etiquetaRol: Record<Rol, string> = {
  ADMIN: 'Administrador',
  EMPLEADO: 'Empleado',
  VETERINARIO: 'Veterinario',
};

export default function Sidebar({ rol, nombre }: { rol: Rol; nombre: string }) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);

  const iniciales = nombre
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const contenido = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#33291d] to-[#1c160f] text-rancho-crema">
      {/* Marca */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <Image src="/logo.svg" alt="" width={40} height={40} className="rounded-lg shadow" />
        <div className="min-w-0">
          <p className="font-serif text-lg font-bold leading-none truncate">Rancho App</p>
          <p className="text-[11px] text-rancho-oro/90 tracking-wide">Gestión ganadera</p>
        </div>
      </div>

      {/* Usuario */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rancho-pasto/30 text-sm font-bold text-white ring-1 ring-rancho-oro/40">
          {iniciales}
        </div>
        <div className="min-w-0">
          <p className="font-semibold truncate text-sm">{nombre}</p>
          <p className="text-[11px] text-rancho-oro">{etiquetaRol[rol]}</p>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {grupos.map((grupo) => {
          const visibles = grupo.items.filter((i) => i.roles.includes(rol));
          if (visibles.length === 0) return null;
          return (
            <div key={grupo.titulo}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-rancho-crema/40">
                {grupo.titulo}
              </p>
              <div className="space-y-0.5">
                {visibles.map((item) => {
                  const activo = pathname === item.href || pathname.startsWith(item.href + '/');
                  const Icono = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setAbierto(false)}
                      className={cn(
                        'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        activo
                          ? 'bg-rancho-pasto/25 text-white font-semibold'
                          : 'text-rancho-crema/75 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      {activo && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full bg-rancho-oro" />
                      )}
                      <Icono className={cn('h-[18px] w-[18px] shrink-0', activo ? 'text-rancho-oro' : 'text-rancho-crema/60 group-hover:text-rancho-oro')} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <button
        onClick={() => signOut({ callbackUrl: '/' })}
        className="m-3 flex items-center justify-center gap-2 rounded-lg bg-white/5 px-3 py-2.5 text-sm text-rancho-crema transition-colors hover:bg-destructive hover:text-destructive-foreground"
      >
        <LogOut className="h-4 w-4" />
        Cerrar sesión
      </button>
    </div>
  );

  return (
    <>
      {/* Top bar móvil */}
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between border-b border-border bg-card/95 px-4 py-3 backdrop-blur">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image src="/logo.svg" alt="" width={32} height={32} />
          <span className="font-serif font-bold">Rancho App</span>
        </Link>
        <button
          onClick={() => setAbierto(true)}
          className="rounded-lg p-2 hover:bg-muted"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Aside escritorio */}
      <aside className="hidden md:flex w-64 shrink-0 sticky top-0 h-screen">
        {contenido}
      </aside>

      {/* Drawer móvil */}
      {abierto && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setAbierto(false)} />
          <div className="relative w-72 max-w-[80%] shadow-2xl">
            <button
              onClick={() => setAbierto(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-rancho-crema hover:bg-white/10"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            {contenido}
          </div>
        </div>
      )}
    </>
  );
}
