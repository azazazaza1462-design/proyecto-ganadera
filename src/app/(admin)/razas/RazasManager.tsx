'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Raza = {
  id: string;
  nombre: string;
  origen: string | null;
  descripcion: string | null;
  caracteristicas: string | null;
  fotoUrl: string | null;
  _count: { animales: number };
};

export default function RazasManager({ razas, puedeCrear }: { razas: Raza[]; puedeCrear: boolean }) {
  const router = useRouter();
  const [modal, setModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());

    const res = await fetch('/api/razas', {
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

  return (
    <>
      {puedeCrear && (
        <div className="flex justify-end">
          <button
            onClick={() => setModal(true)}
            className="rounded-md bg-rancho-pasto text-white px-4 py-2 text-sm font-semibold"
          >
            + Nueva raza
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {razas.map((r) => (
          <div key={r.id} className="rounded-lg border border-border bg-background p-5">
            <div className="flex items-start justify-between">
              <h3 className="font-serif text-xl font-bold">{r.nombre}</h3>
              <span className="text-xs px-2 py-0.5 bg-secondary rounded">{r._count.animales} animales</span>
            </div>
            {r.origen && <p className="text-xs text-muted-foreground">{r.origen}</p>}
            {r.descripcion && <p className="text-sm mt-2 text-foreground/80">{r.descripcion}</p>}
            {r.caracteristicas && (
              <p className="text-xs text-muted-foreground mt-2 italic">{r.caracteristicas}</p>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold mb-4">Nueva raza</h2>
            {error && <p className="text-sm text-destructive mb-2">{error}</p>}
            <form onSubmit={crear} className="space-y-3">
              <input name="nombre" required placeholder="Nombre" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input name="origen" placeholder="Origen" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <textarea name="descripcion" rows={3} placeholder="Descripción" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <textarea name="caracteristicas" rows={2} placeholder="Características" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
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
