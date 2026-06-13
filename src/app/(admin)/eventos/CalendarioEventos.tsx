'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { etiquetaTipoEvento, formatearFecha, formatearFechaCorta } from '@/lib/utils';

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
};

const COLOR_TIPO: Record<string, { bg: string; text: string; dot: string; border: string }> = {
  SINCRONIZACION:        { bg: 'bg-amber-100',    text: 'text-amber-900',    dot: 'bg-amber-500',    border: 'border-amber-300' },
  TRANSFERENCIA_EMBRION: { bg: 'bg-purple-100',   text: 'text-purple-900',   dot: 'bg-purple-500',   border: 'border-purple-300' },
  DIAGNOSTICO_GESTACION: { bg: 'bg-emerald-100',  text: 'text-emerald-900',  dot: 'bg-emerald-500',  border: 'border-emerald-300' },
  VACUNACION:            { bg: 'bg-blue-100',     text: 'text-blue-900',     dot: 'bg-blue-500',     border: 'border-blue-300' },
  DESPARASITACION:       { bg: 'bg-cyan-100',     text: 'text-cyan-900',     dot: 'bg-cyan-500',     border: 'border-cyan-300' },
  PARTO:                 { bg: 'bg-pink-100',     text: 'text-pink-900',     dot: 'bg-pink-500',     border: 'border-pink-300' },
  ABORTO:                { bg: 'bg-red-100',      text: 'text-red-900',      dot: 'bg-red-500',      border: 'border-red-300' },
  PESAJE:                { bg: 'bg-stone-100',    text: 'text-stone-900',    dot: 'bg-stone-500',    border: 'border-stone-300' },
  CONDICION_CORPORAL:    { bg: 'bg-zinc-100',     text: 'text-zinc-900',     dot: 'bg-zinc-500',     border: 'border-zinc-300' },
  TRATAMIENTO:           { bg: 'bg-orange-100',   text: 'text-orange-900',   dot: 'bg-orange-500',   border: 'border-orange-300' },
  REVISION_GENERAL:      { bg: 'bg-teal-100',     text: 'text-teal-900',     dot: 'bg-teal-500',     border: 'border-teal-300' },
};

const colorPara = (tipo: string) => COLOR_TIPO[tipo] ?? COLOR_TIPO.REVISION_GENERAL;

const NOMBRES_MES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function ymd(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function CalendarioEventos({ eventos }: { eventos: Evento[] }) {
  const router = useRouter();
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const [cursor, setCursor] = useState(() => new Date(hoy.getFullYear(), hoy.getMonth(), 1));
  const [diaSeleccionado, setDiaSeleccionado] = useState<string>(ymd(hoy));
  const [filtroTipo, setFiltroTipo] = useState<string>('');

  const eventosPorDia = useMemo(() => {
    const m: Record<string, Evento[]> = {};
    eventos.forEach((e) => {
      if (filtroTipo && e.tipo !== filtroTipo) return;
      const d = new Date(e.fechaProgramada);
      const key = ymd(d);
      m[key] = m[key] || [];
      m[key].push(e);
    });
    return m;
  }, [eventos, filtroTipo]);

  // Construye la grilla del mes (6 semanas, 42 celdas, alineadas al domingo)
  const celdas = useMemo(() => {
    const inicioMes = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const inicio = new Date(inicioMes);
    inicio.setDate(inicio.getDate() - inicioMes.getDay()); // retrocede al domingo
    const items: { fecha: Date; key: string; mismoMes: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const f = new Date(inicio);
      f.setDate(inicio.getDate() + i);
      items.push({
        fecha: f,
        key: ymd(f),
        mismoMes: f.getMonth() === cursor.getMonth(),
      });
    }
    return items;
  }, [cursor]);

  const hoyKey = ymd(hoy);
  const eventosDelDia = (eventosPorDia[diaSeleccionado] ?? []).slice().sort(
    (a, b) => a.fechaProgramada.localeCompare(b.fechaProgramada),
  );

  function navMes(delta: number) {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
  }

  function irHoy() {
    const h = new Date();
    setCursor(new Date(h.getFullYear(), h.getMonth(), 1));
    setDiaSeleccionado(ymd(h));
  }

  async function completar(id: string) {
    const resultado = window.prompt('Resultado del evento (opcional):') ?? '';
    const res = await fetch(`/api/eventos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completado: true, resultado: resultado || null }),
    });
    if (res.ok) router.refresh();
  }

  // Cuenta total de eventos del mes (filtrado)
  const totalMes = celdas
    .filter((c) => c.mismoMes)
    .reduce((acc, c) => acc + (eventosPorDia[c.key]?.length ?? 0), 0);

  // Tipos presentes para la leyenda (compacta)
  const tiposPresentes = Array.from(new Set(eventos.map((e) => e.tipo)));

  return (
    <div className="space-y-4">
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navMes(-1)}
            className="w-8 h-8 rounded border border-border hover:bg-muted flex items-center justify-center"
            aria-label="Mes anterior"
          >
            ‹
          </button>
          <h3 className="font-serif text-xl font-bold min-w-[200px] text-center">
            {NOMBRES_MES[cursor.getMonth()]} {cursor.getFullYear()}
          </h3>
          <button
            onClick={() => navMes(1)}
            className="w-8 h-8 rounded border border-border hover:bg-muted flex items-center justify-center"
            aria-label="Mes siguiente"
          >
            ›
          </button>
          <button
            onClick={irHoy}
            className="ml-2 px-3 py-1.5 text-xs font-semibold rounded border border-border hover:bg-muted"
          >
            Hoy
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {totalMes} {totalMes === 1 ? 'evento' : 'eventos'} este mes
          </span>
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="rounded border border-input px-3 py-1.5 text-xs bg-background"
          >
            <option value="">Todos los tipos</option>
            {Object.keys(COLOR_TIPO).map((t) => (
              <option key={t} value={t}>{etiquetaTipoEvento[t]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-4">
        {/* GRID DEL CALENDARIO */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="grid grid-cols-7 bg-muted/50 border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {DIAS_SEMANA.map((d) => (
              <div key={d} className="px-2 py-2 text-center">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 grid-rows-6">
            {celdas.map((c) => {
              const evs = eventosPorDia[c.key] ?? [];
              const esHoy = c.key === hoyKey;
              const seleccionado = c.key === diaSeleccionado;
              return (
                <button
                  key={c.key}
                  onClick={() => setDiaSeleccionado(c.key)}
                  className={`min-h-[92px] text-left p-1.5 border-b border-r border-border last:border-r-0 transition-colors ${
                    !c.mismoMes ? 'bg-muted/20 text-muted-foreground/50' : 'bg-background hover:bg-muted/40'
                  } ${seleccionado ? 'ring-2 ring-rancho-pasto ring-inset z-10' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${
                        esHoy ? 'bg-rancho-pasto text-white' : ''
                      }`}
                    >
                      {c.fecha.getDate()}
                    </span>
                    {evs.length > 0 && (
                      <span className="text-[10px] text-muted-foreground font-medium">{evs.length}</span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    {evs.slice(0, 3).map((e) => {
                      const col = colorPara(e.tipo);
                      return (
                        <div
                          key={e.id}
                          className={`flex items-center gap-1 text-[10px] px-1 py-0.5 rounded truncate ${col.bg} ${col.text} ${e.completado ? 'opacity-50 line-through' : ''}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${col.dot} shrink-0`} />
                          <span className="truncate font-medium">{etiquetaTipoEvento[e.tipo]}</span>
                        </div>
                      );
                    })}
                    {evs.length > 3 && (
                      <div className="text-[10px] text-muted-foreground font-medium px-1">
                        +{evs.length - 3} más
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PANEL DEL DÍA */}
        <aside className="rounded-lg border border-border bg-card p-4 self-start lg:sticky lg:top-4">
          <h3 className="font-serif text-lg font-bold">
            {formatearFecha(new Date(diaSeleccionado + 'T12:00:00'))}
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            {eventosDelDia.length === 0
              ? 'Sin eventos programados'
              : `${eventosDelDia.length} ${eventosDelDia.length === 1 ? 'evento' : 'eventos'}`}
          </p>

          {eventosDelDia.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
              Sin actividades para este día
            </div>
          ) : (
            <ul className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {eventosDelDia.map((e) => {
                const col = colorPara(e.tipo);
                return (
                  <li
                    key={e.id}
                    className={`rounded-lg border-l-4 ${col.border} ${col.bg} p-3`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold uppercase tracking-wide ${col.text}`}>
                          {etiquetaTipoEvento[e.tipo]}
                        </p>
                        <Link
                          href={`/animales/${e.animal.id}`}
                          className="block font-semibold text-sm hover:text-rancho-pasto truncate"
                        >
                          {e.animal.nombre ?? e.animal.arete}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {e.animal.raza.nombre} · Arete {e.animal.arete}
                        </p>
                        {e.observaciones && (
                          <p className="text-xs text-foreground/70 mt-1 line-clamp-2">{e.observaciones}</p>
                        )}
                        {e.resultado && (
                          <p className="text-xs italic text-rancho-pasto mt-1">→ {e.resultado}</p>
                        )}
                      </div>
                      {e.completado ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-200 text-green-900 font-bold shrink-0">
                          ✓ Hecho
                        </span>
                      ) : (
                        <button
                          onClick={() => completar(e.id)}
                          className="text-[10px] px-2 py-1 rounded bg-rancho-pasto text-white font-semibold shrink-0 hover:bg-rancho-pasto/90"
                        >
                          Marcar
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Leyenda */}
          {tiposPresentes.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Leyenda
              </p>
              <div className="flex flex-wrap gap-1.5">
                {tiposPresentes.map((t) => {
                  const col = colorPara(t);
                  return (
                    <span
                      key={t}
                      className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded ${col.bg} ${col.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                      {etiquetaTipoEvento[t]}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export { colorPara as colorTipoEvento };
