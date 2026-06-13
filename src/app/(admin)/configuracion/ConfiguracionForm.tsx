'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Config = {
  nombre: string;
  descripcion: string | null;
  historia: string | null;
  mision: string | null;
  direccion: string | null;
  telefono: string | null;
  email: string | null;
  whatsapp: string | null;
  facebook: string | null;
  instagram: string | null;
  logoUrl: string | null;
  heroImageUrl: string | null;
} | null;

export default function ConfiguracionForm({ config }: { config: Config }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setExito(false);
    setEnviando(true);

    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());

    const res = await fetch('/api/configuracion', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    setEnviando(false);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setError(err.error || 'Error al guardar');
      return;
    }
    setExito(true);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Seccion titulo="Identidad">
        <Campo label="Nombre del rancho *">
          <input name="nombre" required defaultValue={config?.nombre ?? ''} className="input" />
        </Campo>
        <Campo label="Descripción corta" full>
          <textarea name="descripcion" rows={2} defaultValue={config?.descripcion ?? ''} className="input" />
        </Campo>
        <Campo label="Historia" full>
          <textarea name="historia" rows={4} defaultValue={config?.historia ?? ''} className="input" />
        </Campo>
        <Campo label="Misión" full>
          <textarea name="mision" rows={3} defaultValue={config?.mision ?? ''} className="input" />
        </Campo>
      </Seccion>

      <Seccion titulo="Contacto">
        <Campo label="Dirección">
          <input name="direccion" defaultValue={config?.direccion ?? ''} className="input" />
        </Campo>
        <Campo label="Teléfono">
          <input name="telefono" defaultValue={config?.telefono ?? ''} className="input" />
        </Campo>
        <Campo label="Email">
          <input type="email" name="email" defaultValue={config?.email ?? ''} className="input" />
        </Campo>
        <Campo label="WhatsApp (con código país)">
          <input name="whatsapp" placeholder="+521234567890" defaultValue={config?.whatsapp ?? ''} className="input" />
        </Campo>
      </Seccion>

      <Seccion titulo="Redes y multimedia">
        <Campo label="Facebook">
          <input name="facebook" defaultValue={config?.facebook ?? ''} className="input" />
        </Campo>
        <Campo label="Instagram">
          <input name="instagram" defaultValue={config?.instagram ?? ''} className="input" />
        </Campo>
        <Campo label="URL del logo">
          <input name="logoUrl" defaultValue={config?.logoUrl ?? ''} className="input" />
        </Campo>
        <Campo label="URL imagen hero">
          <input name="heroImageUrl" defaultValue={config?.heroImageUrl ?? ''} className="input" />
        </Campo>
      </Seccion>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {exito && <p className="text-sm text-rancho-pasto">✓ Cambios guardados</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={enviando} className="rounded bg-rancho-pasto text-white px-6 py-2 font-semibold disabled:opacity-50">
          {enviando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.375rem;
          border: 1px solid hsl(var(--input));
          background-color: hsl(var(--background));
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
        .input:focus {
          outline: none;
          box-shadow: 0 0 0 2px hsl(var(--ring));
        }
      `}</style>
    </form>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <h3 className="font-serif text-lg font-bold mb-4">{titulo}</h3>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Campo({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-medium mb-1 text-foreground/80">{label}</label>
      {children}
    </div>
  );
}
