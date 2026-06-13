import { prisma } from '@/lib/prisma';

export default async function GeneticaPage() {
  const [razas, lineas] = await Promise.all([
    prisma.raza.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.lineaGenetica.findMany({ orderBy: { nombre: 'asc' } }),
  ]);

  return (
    <div className="container py-12">
      <header className="max-w-3xl">
        <h1 className="font-serif text-4xl font-bold">Genética</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Trabajamos con razas y líneas seleccionadas internacionalmente, con énfasis en
          fertilidad, ganancia diaria de peso y calidad de carne.
        </p>
      </header>

      {/* RAZAS */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold mb-6">Razas que manejamos</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {razas.map((r) => (
            <article key={r.id} className="rounded-lg border border-border bg-background p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-3xl">🐂</span>
                <h3 className="font-serif text-xl font-bold">{r.nombre}</h3>
              </div>
              {r.origen && <p className="text-xs text-muted-foreground">📍 {r.origen}</p>}
              {r.descripcion && <p className="text-sm text-foreground/80 mt-3 leading-relaxed">{r.descripcion}</p>}
              {r.caracteristicas && (
                <p className="text-xs text-muted-foreground mt-3 italic border-t border-border pt-3">
                  {r.caracteristicas}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* LÍNEAS GENÉTICAS */}
      {lineas.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl font-bold mb-6">Líneas genéticas trabajadas</h2>
          <div className="space-y-4">
            {lineas.map((l) => (
              <article key={l.id} className="rounded-lg border border-border bg-background p-5">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <h3 className="font-serif text-xl font-bold">{l.nombre}</h3>
                  {l.certificacion && (
                    <span className="text-xs px-2 py-0.5 bg-rancho-oro/20 text-rancho-carbon rounded">
                      ✓ {l.certificacion}
                    </span>
                  )}
                </div>
                {l.origen && <p className="text-xs text-muted-foreground mt-1">📍 {l.origen}</p>}
                {l.descripcion && <p className="text-sm text-foreground/80 mt-2">{l.descripcion}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mt-16 bg-rancho-carbon text-rancho-crema rounded-xl p-8 md:p-12 text-center">
        <h2 className="font-serif text-3xl font-bold">¿Qué nos diferencia?</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <Diferencial icono="🧊" titulo="Embriones importados" texto="Trabajamos semen y embriones de toros campeones de Brasil, EE.UU. y Japón." />
          <Diferencial icono="📋" titulo="Trazabilidad total" texto="Cada animal con registro asociativo, ADN verificado y pedigree disponible." />
          <Diferencial icono="🔬" titulo="Programa estructurado" texto="Selección por EPDs, evaluación reproductiva y mejoramiento continuo." />
        </div>
      </section>
    </div>
  );
}

function Diferencial({ icono, titulo, texto }: { icono: string; titulo: string; texto: string }) {
  return (
    <div>
      <div className="text-4xl mb-2">{icono}</div>
      <h3 className="font-bold text-rancho-oro">{titulo}</h3>
      <p className="text-sm text-rancho-crema/80 mt-1">{texto}</p>
    </div>
  );
}
