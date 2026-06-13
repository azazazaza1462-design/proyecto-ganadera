'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { TipoEvento } from '@prisma/client';
import { etiquetaTipoEvento, formatearFechaCorta } from '@/lib/utils';
import CalendarioEventos, { colorTipoEvento } from './CalendarioEventos';

type Evento = {
  id: string;
  animalId: string;
  tipo: string;
  fechaProgramada: string;
  fechaRealizada: string | null;
  completado: boolean;
  observaciones: string | null;
  resultado: string | null;
  animal: { id: string; arete: string; nombre: string | null; raza: { nombre: string } };
  creadoPor: { nombre: string } | null;
};

type Animal = { id: string; arete: string; nombre: string | null };

export default function EventosManager({ eventos, animales }: { eventos: Evento[]; animales: Animal[] }) {
  const router = useRouter();
  const [vista, setVista] = useState<'calendario' | 'lista'>('calendario');
  const [filtroTipo, setFiltroTipo] = useState<string>('');
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'pendientes' | 'completados'>('todos');
  const [modal, setModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    return eventos.filter((e) => {
      if (filtroTipo && e.tipo !== filtroTipo) return false;
      if (filtroEstado === 'pendientes' && e.completado) return false;
      if (filtroEstado === 'completados' && !e.completado) return false;
      return true;
    });
  }, [eventos, filtroTipo, filtroEstado]);

  async function completar(id: string) {
    const resultado = window.prompt('Resultado del evento (opcional):') ?? '';
    const res = await fetch(`/api/eventos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completado: true, resultado: resultado || null }),
    });
    if (res.ok) router.refresh();
  }

  async function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {};
    fd.forEach((v, k) => { if (v !== '') body[k] = v; });
    if (body.fechaProgramada) body.fechaProgramada = new Date(body.fechaProgramada as string).toISOString();

    const res = await fetch('/api/eventos', {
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

  // KPIs rápidos
  const ahora = new Date();
  const inicioHoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const finHoy = new Date(inicioHoy);
  finHoy.setDate(finHoy.getDate() + 1);

  const kpiHoy = eventos.filter(
    (e) =>
      new Date(e.fechaProgramada) >= inicioHoy &&
      new Date(e.fechaProgramada) < finHoy &&
      !e.completado,
  ).length;
  const kpiAtrasados = eventos.filter(
    (e) => !e.completado && new Date(e.fechaProgramada) < inicioHoy,
  ).length;
  const kpiPendientes = eventos.filter((e) => !e.completado).length;
  const kpiCompletados = eventos.filter((e) => e.completado).length;

  return (
    <>
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiBlock label="Hoy" valor={kpiHoy} color="bg-rancho-pasto" icono="📌" />
        <KpiBlock label="Atrasados" valor={kpiAtrasados} color="bg-destructive" icono="⚠️" />
        <KpiBlock label="Pendientes" valor={kpiPendientes} color="bg-amber-500" icono="⏳" />
        <KpiBlock label="Completados" valor={kpiCompletados} color="bg-emerald-600" icono="✓" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
        <div className="inline-flex rounded-lg border border-border p-1 bg-muted/40">
          <button
            onClick={() => setVista('calendario')}
            className={`px-3 py-1.5 text-xs rounded font-semibold transition ${vista === 'calendario' ? 'bg-rancho-pasto text-white shadow' : 'text-foreground/70 hover:text-foreground'}`}
          >
            📅 Calendario
          </button>
          <button
            onClick={() => setVista('lista')}
            className={`px-3 py-1.5 text-xs rounded font-semibold transition ${vista === 'lista' ? 'bg-rancho-pasto text-white shadow' : 'text-foreground/70 hover:text-foreground'}`}
          >
            📋 Lista
          </button>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {vista === 'lista' && (
            <>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="rounded border border-input px-3 py-1.5 text-xs bg-background"
              >
                <option value="">Todos los tipos</option>
                {Object.values(TipoEvento).map((t) => (
                  <option key={t} value={t}>{etiquetaTipoEvento[t]}</option>
                ))}
              </select>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value as typeof filtroEstado)}
                className="rounded border border-input px-3 py-1.5 text-xs bg-background"
              >
                <option value="todos">Todos</option>
                <option value="pendientes">Pendientes</option>
                <option value="completados">Completados</option>
              </select>
            </>
          )}
          <button
            onClick={() => setModal(true)}
            className="rounded bg-rancho-pasto text-white px-3 py-1.5 text-xs font-bold hover:bg-rancho-pasto/90 shadow-sm"
          >
            + Nuevo evento
          </button>
        </div>
      </div>

      {vista === 'calendario' ? (
        <CalendarioEventos eventos={eventos} />
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Animal</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Notas</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtrados.map((e) => {
                const col = colorTipoEvento(e.tipo);
                return (
                  <tr key={e.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 text-xs whitespace-nowrap">{formatearFechaCorta(e.fechaProgramada)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded ${col.bg} ${col.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                        {etiquetaTipoEvento[e.tipo]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/animales/${e.animal.id}`} className="text-rancho-pasto hover:underline font-medium">
                        {e.animal.nombre ?? e.animal.arete}
                      </Link>
                      <span className="text-xs text-muted-foreground block">{e.animal.raza.nombre}</span>
                    </td>
                    <td className="px-4 py-3">
                      {e.completado ? (
                        <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-800 font-semibold">Completado</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-800 font-semibold">Pendiente</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs max-w-xs truncate">
                      {e.resultado ? <span className="italic text-rancho-pasto">→ {e.resultado}</span> : e.observaciones}
                    </td>
                    <td className="px-4 py-3">
                      {!e.completado && (
                        <button
                          onClick={() => completar(e.id)}
                          className="text-xs px-2 py-1 bg-rancho-pasto text-white rounded font-semibold hover:bg-rancho-pasto/90"
                        >
                          Marcar hecho
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtrados.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">Sin eventos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-xl max-w-md w-full p-6 shadow-2xl border border-border">
            <h2 className="font-serif text-xl font-bold mb-1">Nuevo evento</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Programa una consulta, vacunación, parto o cualquier actividad sanitaria/reproductiva.
            </p>
            {error && <p className="text-sm text-destructive mb-2">{error}</p>}
            <form onSubmit={crear} className="space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Animal</label>
                <select name="animalId" required className="mt-1 w-full rounded border border-input px-3 py-2 text-sm bg-background">
                  <option value="">— Selecciona un animal —</option>
                  {animales.map((a) => <option key={a.id} value={a.id}>{a.nombre ?? a.arete} ({a.arete})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tipo de evento</label>
                <select name="tipo" required className="mt-1 w-full rounded border border-input px-3 py-2 text-sm bg-background">
                  <option value="">— Selecciona el tipo —</option>
                  {Object.values(TipoEvento).map((t) => <option key={t} value={t}>{etiquetaTipoEvento[t]}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fecha programada</label>
                <input
                  type="date"
                  name="fechaProgramada"
                  required
                  className="mt-1 w-full rounded border border-input px-3 py-2 text-sm bg-background"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Observaciones</label>
                <textarea
                  name="observaciones"
                  rows={3}
                  placeholder="Detalles, medicamento, motivo de consulta…"
                  className="mt-1 w-full rounded border border-input px-3 py-2 text-sm bg-background"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2 text-sm rounded border border-border hover:bg-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm rounded bg-rancho-pasto text-white font-semibold hover:bg-rancho-pasto/90"
                >
                  Crear evento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function KpiBlock({ label, valor, color, icono }: { label: string; valor: number; color: string; icono: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg ${color} text-white flex items-center justify-center text-lg shadow-sm`}>
        {icono}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">{label}</p>
        <p className="text-2xl font-bold leading-none mt-0.5">{valor}</p>
      </div>
    </div>
  );
}
