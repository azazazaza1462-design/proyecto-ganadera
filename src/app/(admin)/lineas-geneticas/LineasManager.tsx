'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Linea = {
  id: string;
  nombre: string;
  descripcion: string | null;
  origen: string | null;
  certificacion: string | null;
  _count: { animales: number };
};

export default function LineasManager({ lineas, puedeCrear }: { lineas: Linea[]; puedeCrear: boolean }) {
  const router = useRouter();
  const [modal, setModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());

    const res = await fetch('/api/lineas-geneticas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setError('Error al crear');
      return;
    }
    setModal(false);
    router.refresh();
  }

  return (
    <>
      {puedeCrear && (
        <div className="flex justify-end">
          <button onClick={() => setModal(true)} className="rounded-md bg-rancho-pasto text-white px-4 py-2 text-sm font-semibold">
            + Nueva línea
          </button>
        </div>
      )}

      <div className="rounded-lg border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Origen</th>
              <th className="px-4 py-3">Certificación</th>
              <th className="px-4 py-3">Descripción</th>
              <th className="px-4 py-3">Animales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lineas.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-bold">{l.nombre}</td>
                <td className="px-4 py-3 text-muted-foreground">{l.origen ?? '—'}</td>
                <td className="px-4 py-3 text-muted-foreground">{l.certificacion ?? '—'}</td>
                <td className="px-4 py-3 text-foreground/80 max-w-md">{l.descripcion ?? '—'}</td>
                <td className="px-4 py-3 text-center">{l._count.animales}</td>
              </tr>
            ))}
            {lineas.length === 0 && (
              <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">Sin líneas registradas.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold mb-4">Nueva línea genética</h2>
            {error && <p className="text-sm text-destructive mb-2">{error}</p>}
            <form onSubmit={crear} className="space-y-3">
              <input name="nombre" required placeholder="Nombre de la línea" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input name="origen" placeholder="Origen" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input name="certificacion" placeholder="Certificación / Asociación" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <textarea name="descripcion" rows={3} placeholder="Descripción" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-sm rounded border">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 text-sm rounded bg-rancho-pasto text-white font-semibold">
                  Crear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
