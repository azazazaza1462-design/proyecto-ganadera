import { notFound } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  etiquetaCategoria,
  etiquetaEstatusReproductivo,
  etiquetaCalidad,
  etiquetaSexo,
  etiquetaTipoEvento,
  colorEstatusReproductivo,
  colorCalidad,
  formatearFecha,
  formatearFechaCorta,
  formatearMoneda,
  formatearNumero,
  calcularEdad,
} from '@/lib/utils';

type Params = Promise<{ id: string }>;

export default async function DetalleAnimalPage({ params }: { params: Params }) {
  const { id } = await params;
  const session = await auth();
  const esAdmin = session?.user.rol === 'ADMIN';
  const esVet = session?.user.rol === 'VETERINARIO';
  const verCostos = esAdmin;

  const animal = await prisma.animal.findUnique({
    where: { id },
    include: {
      raza: true,
      lineaGenetica: true,
      padre: { include: { raza: true } },
      madre: { include: { raza: true } },
      eventos: {
        orderBy: { fechaProgramada: 'desc' },
        include: { embrion: true, receptora: true, creadoPor: { select: { nombre: true } } },
      },
      tratamientos: {
        orderBy: { fechaAplicacion: 'desc' },
        include: { aplicadoPor: { select: { nombre: true } } },
      },
      pesajes: { orderBy: { fecha: 'asc' } },
      embrionesProducidos: { orderBy: { fechaProduccion: 'desc' } },
    },
  });

  if (!animal) notFound();

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-4">
          <div className="w-24 h-24 rounded-lg bg-muted overflow-hidden flex items-center justify-center text-5xl">
            {animal.fotoPrincipal ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={animal.fotoPrincipal} alt="" className="w-full h-full object-cover" />
            ) : (
              <span>🐄</span>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              <Link href="/animales" className="hover:underline">Animales</Link> / {animal.arete}
            </p>
            <h1 className="font-serif text-3xl font-bold">{animal.nombre ?? animal.arete}</h1>
            <p className="text-sm text-muted-foreground">Arete: <span className="font-mono">{animal.arete}</span></p>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge color={colorCalidad(animal.calidadGenetica)}>{etiquetaCalidad[animal.calidadGenetica]}</Badge>
              <Badge color="bg-secondary text-secondary-foreground">{etiquetaCategoria[animal.categoria]}</Badge>
              <Badge color={colorEstatusReproductivo(animal.estatusReproductivo)}>
                {etiquetaEstatusReproductivo[animal.estatusReproductivo]}
              </Badge>
              <Badge color="bg-muted text-muted-foreground">{etiquetaSexo[animal.sexo]}</Badge>
            </div>
          </div>
        </div>
        <Link
          href={`/animales/${animal.id}/editar`}
          className="inline-flex items-center rounded-md bg-rancho-carbon text-white px-4 py-2 text-sm font-semibold"
        >
          ✏️ Editar
        </Link>
      </div>

      {/* GRID DE INFO */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* INFO GENERAL */}
        <section className="rounded-lg border border-border bg-background p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold">Información general</h2>
          <Dato label="Edad" valor={calcularEdad(animal.fechaNacimiento)} />
          <Dato label="Fecha nacimiento" valor={formatearFecha(animal.fechaNacimiento)} />
          <Dato label="Ingreso al rancho" valor={formatearFecha(animal.fechaIngreso)} />
          <Dato label="Ubicación" valor={animal.ubicacion ?? '—'} />
          <Dato label="Peso actual" valor={animal.pesoActual ? `${formatearNumero(animal.pesoActual)} kg` : '—'} />
          <Dato label="Condición corporal" valor={animal.condicionCorporal ? `${animal.condicionCorporal} / 5` : '—'} />
        </section>

        {/* GENÉTICA */}
        <section className="rounded-lg border border-border bg-background p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold">Genética</h2>
          <Dato
            label="Raza"
            valor={`${animal.raza.nombre}${animal.porcentajeRaza && animal.porcentajeRaza < 100 ? ` (${animal.porcentajeRaza}%)` : ''}`}
          />
          <Dato label="Línea genética" valor={animal.lineaGenetica?.nombre ?? '—'} />
          <Dato label="Calidad" valor={etiquetaCalidad[animal.calidadGenetica]} />
          <Dato label="Registro genealógico" valor={animal.registroGenealogico ?? '—'} />
          <Dato
            label="Padre"
            valor={
              animal.padre ? (
                <Link href={`/animales/${animal.padre.id}`} className="text-rancho-pasto hover:underline">
                  {animal.padre.nombre ?? animal.padre.arete}
                </Link>
              ) : '—'
            }
          />
          <Dato
            label="Madre"
            valor={
              animal.madre ? (
                <Link href={`/animales/${animal.madre.id}`} className="text-rancho-pasto hover:underline">
                  {animal.madre.nombre ?? animal.madre.arete}
                </Link>
              ) : '—'
            }
          />
        </section>

        {/* VENTA */}
        {esAdmin && (
          <section className="rounded-lg border border-border bg-background p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold">Venta</h2>
            <Dato label="Estatus" valor={animal.estatusVenta} />
            <Dato label="Precio" valor={animal.precioVenta ? formatearMoneda(animal.precioVenta as unknown as number) : '—'} />
            <Dato label="Embriones producidos" valor={animal.embrionesProducidos.length} />
          </section>
        )}
      </div>

      {/* OBSERVACIONES */}
      {animal.observaciones && (
        <section className="rounded-lg border border-border bg-background p-5">
          <h2 className="font-serif text-lg font-bold mb-2">Observaciones</h2>
          <p className="text-sm text-foreground/80 whitespace-pre-line">{animal.observaciones}</p>
        </section>
      )}

      {/* EVENTOS */}
      <section className="rounded-lg border border-border bg-background p-5">
        <h2 className="font-serif text-lg font-bold mb-3">📅 Eventos ({animal.eventos.length})</h2>
        {animal.eventos.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Sin eventos registrados.</p>
        ) : (
          <ul className="divide-y divide-border">
            {animal.eventos.map((e) => (
              <li key={e.id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{etiquetaTipoEvento[e.tipo]}</p>
                    <p className="text-xs text-muted-foreground">
                      Programado: {formatearFechaCorta(e.fechaProgramada)}
                      {e.fechaRealizada && ` · Realizado: ${formatearFechaCorta(e.fechaRealizada)}`}
                      {e.creadoPor && ` · ${e.creadoPor.nombre}`}
                    </p>
                    {e.observaciones && <p className="text-sm mt-1 text-foreground/70">{e.observaciones}</p>}
                    {e.resultado && (
                      <p className="text-sm mt-1 italic text-rancho-pasto">→ {e.resultado}</p>
                    )}
                  </div>
                  <Badge color={e.completado ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {e.completado ? 'Completado' : 'Pendiente'}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* TRATAMIENTOS — sólo Admin / Vet */}
      {(esAdmin || esVet) && (
        <section className="rounded-lg border border-border bg-background p-5">
          <h2 className="font-serif text-lg font-bold mb-3">💊 Tratamientos ({animal.tratamientos.length})</h2>
          {animal.tratamientos.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Sin tratamientos registrados.</p>
          ) : (
            <ul className="divide-y divide-border">
              {animal.tratamientos.map((t) => (
                <li key={t.id} className="py-3">
                  <p className="font-semibold">{t.medicamento}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatearFechaCorta(t.fechaAplicacion)} · {t.dosis} {t.via && `· ${t.via}`}
                    {t.aplicadoPor && ` · ${t.aplicadoPor.nombre}`}
                  </p>
                  <p className="text-sm text-foreground/80">Motivo: {t.motivo}</p>
                  {verCostos && t.costo != null && (
                    <p className="text-xs text-rancho-pasto font-semibold mt-1">
                      Costo: {formatearMoneda(t.costo as unknown as number)}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* PESAJES */}
      <section className="rounded-lg border border-border bg-background p-5">
        <h2 className="font-serif text-lg font-bold mb-3">⚖️ Pesajes ({animal.pesajes.length})</h2>
        {animal.pesajes.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Sin pesajes registrados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2">Peso (kg)</th>
                <th className="px-3 py-2">Condición</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {animal.pesajes.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2">{formatearFechaCorta(p.fecha)}</td>
                  <td className="px-3 py-2 font-semibold">{formatearNumero(p.peso)}</td>
                  <td className="px-3 py-2">{p.condicionCorporal ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return <span className={`px-2 py-1 rounded-md text-xs font-bold ${color}`}>{children}</span>;
}

function Dato({ label, valor }: { label: string; valor: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="font-semibold mt-0.5">{valor}</dd>
    </div>
  );
}
