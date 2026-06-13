'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sexo, CategoriaAnimal, EstatusReproductivo, EstatusVenta, CalidadGenetica } from '@prisma/client';
import {
  etiquetaSexo,
  etiquetaCategoria,
  etiquetaEstatusReproductivo,
  etiquetaEstatusVenta,
  etiquetaCalidad,
} from '@/lib/utils';

type Animal = {
  id?: string;
  arete?: string;
  nombre?: string | null;
  sexo?: Sexo;
  categoria?: CategoriaAnimal;
  fechaNacimiento?: string | Date | null;
  razaId?: string;
  porcentajeRaza?: number | null;
  lineaGeneticaId?: string | null;
  calidadGenetica?: CalidadGenetica;
  registroGenealogico?: string | null;
  pedigreeUrl?: string | null;
  padreId?: string | null;
  madreId?: string | null;
  estatusReproductivo?: EstatusReproductivo;
  estatusVenta?: EstatusVenta;
  precioVenta?: unknown;
  ubicacion?: string | null;
  pesoActual?: number | null;
  condicionCorporal?: number | null;
  observaciones?: string | null;
};

type Props = {
  modo: 'crear' | 'editar';
  animal?: Animal;
  razas: { id: string; nombre: string }[];
  lineas: { id: string; nombre: string }[];
  posiblesPadres: { id: string; arete: string; nombre: string | null }[];
  posiblesMadres: { id: string; arete: string; nombre: string | null }[];
  puedeVerPrecios: boolean;
};

export default function AnimalForm({ modo, animal, razas, lineas, posiblesPadres, posiblesMadres, puedeVerPrecios }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function fechaInput(v: string | Date | null | undefined): string {
    if (!v) return '';
    const d = typeof v === 'string' ? new Date(v) : v;
    return d.toISOString().slice(0, 10);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {};
    fd.forEach((value, key) => {
      if (value === '') return;
      body[key] = value;
    });

    // Tipos numéricos
    if (body.porcentajeRaza) body.porcentajeRaza = Number(body.porcentajeRaza);
    if (body.precioVenta) body.precioVenta = Number(body.precioVenta);
    if (body.pesoActual) body.pesoActual = Number(body.pesoActual);
    if (body.condicionCorporal) body.condicionCorporal = Number(body.condicionCorporal);

    // Fecha → ISO datetime
    if (body.fechaNacimiento) {
      body.fechaNacimiento = new Date(body.fechaNacimiento as string).toISOString();
    }

    const url = modo === 'crear' ? '/api/animales' : `/api/animales/${animal?.id}`;
    const method = modo === 'crear' ? 'POST' : 'PATCH';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    setEnviando(false);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setError(err.error || 'Error al guardar');
      return;
    }

    const saved = await res.json();
    router.push(`/animales/${saved.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>
      )}

      {/* IDENTIDAD */}
      <Seccion titulo="Identidad">
        <Campo label="Arete *" requerido>
          <input
            name="arete"
            required
            disabled={modo === 'editar'}
            defaultValue={animal?.arete}
            className="input"
          />
        </Campo>
        <Campo label="Nombre">
          <input name="nombre" defaultValue={animal?.nombre ?? ''} className="input" />
        </Campo>
        <Campo label="Sexo *" requerido>
          <select name="sexo" required defaultValue={animal?.sexo} className="input">
            <option value="">—</option>
            {Object.values(Sexo).map((s) => (
              <option key={s} value={s}>{etiquetaSexo[s]}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Categoría *" requerido>
          <select name="categoria" required defaultValue={animal?.categoria} className="input">
            <option value="">—</option>
            {Object.values(CategoriaAnimal).map((c) => (
              <option key={c} value={c}>{etiquetaCategoria[c]}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Fecha de nacimiento">
          <input type="date" name="fechaNacimiento" defaultValue={fechaInput(animal?.fechaNacimiento)} className="input" />
        </Campo>
        <Campo label="Ubicación">
          <input name="ubicacion" defaultValue={animal?.ubicacion ?? ''} className="input" />
        </Campo>
      </Seccion>

      {/* GENÉTICA */}
      <Seccion titulo="Genética">
        <Campo label="Raza *" requerido>
          <select name="razaId" required defaultValue={animal?.razaId} className="input">
            <option value="">—</option>
            {razas.map((r) => (
              <option key={r.id} value={r.id}>{r.nombre}</option>
            ))}
          </select>
        </Campo>
        <Campo label="% raza">
          <input type="number" min="0" max="100" step="1" name="porcentajeRaza" defaultValue={animal?.porcentajeRaza ?? 100} className="input" />
        </Campo>
        <Campo label="Línea genética">
          <select name="lineaGeneticaId" defaultValue={animal?.lineaGeneticaId ?? ''} className="input">
            <option value="">— Ninguna —</option>
            {lineas.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Calidad genética">
          <select name="calidadGenetica" defaultValue={animal?.calidadGenetica ?? 'MEDIA'} className="input">
            {Object.values(CalidadGenetica).map((c) => (
              <option key={c} value={c}>{etiquetaCalidad[c]}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Registro genealógico">
          <input name="registroGenealogico" defaultValue={animal?.registroGenealogico ?? ''} className="input" />
        </Campo>
        <Campo label="Padre">
          <select name="padreId" defaultValue={animal?.padreId ?? ''} className="input">
            <option value="">— Sin registro —</option>
            {posiblesPadres.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre ?? p.arete} ({p.arete})</option>
            ))}
          </select>
        </Campo>
        <Campo label="Madre">
          <select name="madreId" defaultValue={animal?.madreId ?? ''} className="input">
            <option value="">— Sin registro —</option>
            {posiblesMadres.map((m) => (
              <option key={m.id} value={m.id}>{m.nombre ?? m.arete} ({m.arete})</option>
            ))}
          </select>
        </Campo>
      </Seccion>

      {/* ESTADO */}
      <Seccion titulo="Estado actual">
        <Campo label="Estatus reproductivo">
          <select name="estatusReproductivo" defaultValue={animal?.estatusReproductivo ?? 'VACIA'} className="input">
            {Object.values(EstatusReproductivo).map((e) => (
              <option key={e} value={e}>{etiquetaEstatusReproductivo[e]}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Peso actual (kg)">
          <input type="number" step="0.1" name="pesoActual" defaultValue={animal?.pesoActual ?? ''} className="input" />
        </Campo>
        <Campo label="Condición corporal (1-5)">
          <input type="number" step="0.5" min="1" max="5" name="condicionCorporal" defaultValue={animal?.condicionCorporal ?? ''} className="input" />
        </Campo>
      </Seccion>

      {/* VENTA (sólo si puede ver precios) */}
      {puedeVerPrecios && (
        <Seccion titulo="Venta">
          <Campo label="Estatus de venta">
            <select name="estatusVenta" defaultValue={animal?.estatusVenta ?? 'NO_DISPONIBLE'} className="input">
              {Object.values(EstatusVenta).map((e) => (
                <option key={e} value={e}>{etiquetaEstatusVenta[e]}</option>
              ))}
            </select>
          </Campo>
          <Campo label="Precio de venta (MXN)">
            <input type="number" step="0.01" name="precioVenta" defaultValue={animal?.precioVenta as number | undefined} className="input" />
          </Campo>
        </Seccion>
      )}

      {/* OBSERVACIONES */}
      <Seccion titulo="Observaciones">
        <div className="sm:col-span-3">
          <textarea
            name="observaciones"
            rows={4}
            defaultValue={animal?.observaciones ?? ''}
            className="textarea min-h-[110px]"
            placeholder="Notas, historial, características distintivas…"
          />
        </div>
      </Seccion>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-border bg-card/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <button type="button" onClick={() => router.back()} className="btn-outline">
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className="btn-primary">
          {enviando ? 'Guardando…' : modo === 'crear' ? 'Crear animal' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="card-surface p-5">
      <h3 className="section-title mb-4 flex items-center gap-2 text-lg">
        <span className="h-5 w-1 rounded-full bg-rancho-pasto" />
        {titulo}
      </h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>
    </div>
  );
}

function Campo({ label, requerido, children }: { label: string; requerido?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="label normal-case tracking-normal">
        {label} {requerido && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}
