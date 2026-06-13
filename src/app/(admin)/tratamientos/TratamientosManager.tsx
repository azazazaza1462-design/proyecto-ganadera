'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatearFechaCorta, formatearMoneda } from '@/lib/utils';

type Tratamiento = {
  id: string;
  medicamento: string;
  dosis: string;
  via: string | null;
  motivo: string;
  fechaAplicacion: string;
  costo: number | null;
  observaciones: string | null;
  animal: { id: string; arete: string; nombre: string | null; raza: { nombre: string } };
  aplicadoPor: { nombre: string } | null;
};

type Animal = { id: string; arete: string; nombre: string | null };

export default function TratamientosManager({
  tratamientos,
  animales,
  verCostos,
}: {
  tratamientos: Tratamiento[];
  animales: Animal[];
  verCostos: boolean;
}) {
  const router = useRouter();
  const [modal, setModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {};
    fd.forEach((v, k) => { if (v !== '') body[k] = v; });
    if (body.costo) body.costo = Number(body.costo);
    if (body.fechaAplicacion) body.fechaAplicacion = new Date(body.fechaAplicacion as string).toISOString();

    const res = await fetch('/api/tratamientos', {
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
      <div className="flex justify-end">
        <button onClick={() => setModal(true)} className="rounded bg-rancho-pasto text-white px-4 py-2 text-sm font-semibold">
          + Nuevo tratamiento
        </button>
      </div>

      <div className="rounded-lg border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Animal</th>
              <th className="px-4 py-3">Medicamento</th>
              <th className="px-4 py-3">Dosis / Vía</th>
              <th className="px-4 py-3">Motivo</th>
              <th className="px-4 py-3">Aplicado por</th>
              {verCostos && <th className="px-4 py-3">Costo</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {tratamientos.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 text-xs">{formatearFechaCorta(t.fechaAplicacion)}</td>
                <td className="px-4 py-3">
                  <Link href={`/animales/${t.animal.id}`} className="text-rancho-pasto hover:underline font-semibold">
                    {t.animal.nombre ?? t.animal.arete}
                  </Link>
                </td>
                <td className="px-4 py-3 font-semibold">{t.medicamento}</td>
                <td className="px-4 py-3 text-xs">{t.dosis} {t.via && `· ${t.via}`}</td>
                <td className="px-4 py-3 text-xs max-w-xs">{t.motivo}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{t.aplicadoPor?.nombre ?? '—'}</td>
                {verCostos && <td className="px-4 py-3 text-xs">{t.costo != null ? formatearMoneda(t.costo) : '—'}</td>}
              </tr>
            ))}
            {tratamientos.length === 0 && (
              <tr><td colSpan={verCostos ? 7 : 6} className="text-center py-12 text-muted-foreground">Sin tratamientos.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold mb-4">Nuevo tratamiento</h2>
            {error && <p className="text-sm text-destructive mb-2">{error}</p>}
            <form onSubmit={crear} className="space-y-3">
              <select name="animalId" required className="w-full rounded border border-input px-3 py-2 text-sm">
                <option value="">— Animal —</option>
                {animales.map((a) => <option key={a.id} value={a.id}>{a.nombre ?? a.arete} ({a.arete})</option>)}
              </select>
              <input name="medicamento" required placeholder="Medicamento" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input name="dosis" required placeholder="Dosis (ej. 5 ml)" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input name="via" placeholder="Vía (IM, SC, oral…)" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input name="motivo" required placeholder="Motivo" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input type="date" name="fechaAplicacion" defaultValue={new Date().toISOString().slice(0, 10)} className="w-full rounded border border-input px-3 py-2 text-sm" />
              <input type="number" step="0.01" name="costo" placeholder="Costo (MXN)" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <textarea name="observaciones" rows={2} placeholder="Observaciones" className="w-full rounded border border-input px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-sm rounded border">Cancelar</button>
                <button type="submit" className="px-4 py-2 text-sm rounded bg-rancho-pasto text-white font-semibold">Registrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
