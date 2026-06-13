'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Rol } from '@prisma/client';
import { etiquetaRol } from '@/lib/utils';

type Usuario = {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
  telefono: string | null;
};

export default function UsuariosManager({ usuarios }: { usuarios: Usuario[] }) {
  const router = useRouter();
  const [modal, setModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());

    const res = await fetch('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setError(err.error || 'Error al crear');
      return;
    }
    setModal(false);
    router.refresh();
  }

  async function toggleActivo(u: Usuario) {
    const res = await fetch('/api/usuarios', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: u.id, activo: !u.activo }),
    });
    if (res.ok) router.refresh();
  }

  return (
    <>
      <div className="flex justify-end">
        <button onClick={() => setModal(true)} className="rounded bg-rancho-pasto text-white px-4 py-2 text-sm font-semibold">
          + Nuevo usuario
        </button>
      </div>

      <div className="rounded-lg border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Estatus</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-bold">{u.nombre}</td>
                <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-secondary">{etiquetaRol[u.rol]}</span>
                </td>
                <td className="px-4 py-3 text-xs">{u.telefono ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${u.activo ? 'bg-green-100 text-green-800' : 'bg-zinc-200 text-zinc-700'}`}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActivo(u)} className="text-xs px-2 py-1 rounded border hover:bg-muted">
                    {u.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold mb-4">Nuevo usuario</h2>
            {error && <p className="text-sm text-destructive mb-2">{error}</p>}
            <form onSubmit={crear} className="space-y-3">
              <input name="nombre" required placeholder="Nombre completo" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input type="email" name="email" required placeholder="Email" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input type="password" name="password" required minLength={6} placeholder="Contraseña (mín. 6)" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <select name="rol" required className="w-full rounded border border-input px-3 py-2 text-sm">
                <option value="">— Rol —</option>
                {Object.values(Rol).map((r) => <option key={r} value={r}>{etiquetaRol[r]}</option>)}
              </select>
              <input name="telefono" placeholder="Teléfono" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-sm rounded border">Cancelar</button>
                <button type="submit" className="px-4 py-2 text-sm rounded bg-rancho-pasto text-white font-semibold">Crear</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
