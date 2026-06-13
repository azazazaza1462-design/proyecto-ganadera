'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatearFechaCorta, formatearMoneda } from '@/lib/utils';

type Embrion = {
  id: string;
  codigo: string;
  donadora: { id: string; arete: string; nombre: string | null; raza: { nombre: string } };
  toro: { id: string; arete: string; nombre: string | null; raza: { nombre: string } } | null;
  toroExterno: string | null;
  fechaProduccion: string;
  calidad: string | null;
  ubicacionTermo: string | null;
  costo: number | null;
  estatus: string;
};

type Op = { id: string; arete: string; nombre: string | null };

export default function EmbrionesManager({
  embriones,
  donadoras,
  sementales,
  puedeCrear,
  verCostos,
}: {
  embriones: Embrion[];
  donadoras: Op[];
  sementales: Op[];
  puedeCrear: boolean;
  verCostos: boolean;
}) {
  const router = useRouter();
  const [modal, setModal] = useState(false);
  const [filtro, setFiltro] = useState<'TODOS' | 'DISPONIBLE' | 'USADO' | 'DESCARTADO'>('TODOS');
  const [error, setError] = useState<string | null>(null);

  async function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {};
    fd.forEach((v, k) => { if (v !== '') body[k] = v; });
    if (body.costo) body.costo = Number(body.costo);
    if (body.fechaProduccion) body.fechaProduccion = new Date(body.fechaProduccion as string).toISOString();

    const res = await fetch('/api/embriones', {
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

  const filtrados = filtro === 'TODOS' ? embriones : embriones.filter((e) => e.estatus === filtro);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['TODOS', 'DISPONIBLE', 'USADO', 'DESCARTADO'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-3 py-1.5 text-xs rounded-md border ${
                filtro === f ? 'bg-rancho-pasto text-white border-rancho-pasto' : 'border-border bg-background'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        {puedeCrear && (
          <button onClick={() => setModal(true)} className="rounded-md bg-rancho-pasto text-white px-4 py-2 text-sm font-semibold">
            + Nuevo embrión
          </button>
        )}
      </div>

      <div className="rounded-lg border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Donadora</th>
              <th className="px-4 py-3">Toro</th>
              <th className="px-4 py-3">Producción</th>
              <th className="px-4 py-3">Calidad</th>
              <th className="px-4 py-3">Ubicación termo</th>
              <th className="px-4 py-3">Estatus</th>
              {verCostos && <th className="px-4 py-3">Costo</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtrados.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-3 font-mono text-xs font-bold">{e.codigo}</td>
                <td className="px-4 py-3">{e.donadora.nombre ?? e.donadora.arete} <span className="text-xs text-muted-foreground">({e.donadora.raza.nombre})</span></td>
                <td className="px-4 py-3">{e.toro ? `${e.toro.nombre ?? e.toro.arete} (${e.toro.raza.nombre})` : e.toroExterno ?? '—'}</td>
                <td className="px-4 py-3 text-xs">{formatearFechaCorta(e.fechaProduccion)}</td>
                <td className="px-4 py-3">{e.calidad ?? '—'}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{e.ubicacionTermo ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    e.estatus === 'DISPONIBLE' ? 'bg-green-100 text-green-800' :
                    e.estatus === 'USADO' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {e.estatus}
                  </span>
                </td>
                {verCostos && <td className="px-4 py-3 text-xs">{e.costo != null ? formatearMoneda(e.costo) : '—'}</td>}
              </tr>
            ))}
            {filtrados.length === 0 && (
              <tr><td colSpan={verCostos ? 8 : 7} className="text-center py-12 text-muted-foreground">Sin embriones.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-lg w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold mb-4">Nuevo embrión</h2>
            {error && <p className="text-sm text-destructive mb-2">{error}</p>}
            <form onSubmit={crear} className="space-y-3">
              <input name="codigo" required placeholder="Código (ej. EMB-006)" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <select name="donadoraId" required className="w-full rounded-md border border-input px-3 py-2 text-sm">
                <option value="">— Donadora —</option>
                {donadoras.map((d) => <option key={d.id} value={d.id}>{d.nombre ?? d.arete} ({d.arete})</option>)}
              </select>
              <select name="toroId" className="w-full rounded-md border border-input px-3 py-2 text-sm">
                <option value="">— Toro propio (opcional) —</option>
                {sementales.map((s) => <option key={s.id} value={s.id}>{s.nombre ?? s.arete} ({s.arete})</option>)}
              </select>
              <input name="toroExterno" placeholder="Toro externo (si no es propio)" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input type="date" name="fechaProduccion" required className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input name="calidad" placeholder="Calidad (Grado 1, 2, 3)" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input name="ubicacionTermo" placeholder="Ubicación en termo" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <input type="number" step="0.01" name="costo" placeholder="Costo (MXN)" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
              <textarea name="observaciones" rows={2} placeholder="Observaciones" className="w-full rounded-md border border-input px-3 py-2 text-sm" />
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
