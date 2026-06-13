import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import {
  formatearMoneda,
  calcularEdad,
  formatearFecha,
  etiquetaCategoria,
  etiquetaCalidad,
  etiquetaSexo,
  colorCalidad,
} from '@/lib/utils';
import { imagenAnimal } from '@/lib/animal-images';

type Params = Promise<{ id: string }>;

export default async function DetalleVentaPage({ params }: { params: Params }) {
  const { id } = await params;

  const [animal, config] = await Promise.all([
    prisma.animal.findFirst({
      where: { id, activo: true, estatusVenta: { in: ['DISPONIBLE', 'RESERVADO'] } },
      include: {
        raza: true,
        lineaGenetica: true,
        padre: {
          include: {
            raza: true,
            padre: { include: { raza: true } },
            madre: { include: { raza: true } },
          },
        },
        madre: {
          include: {
            raza: true,
            padre: { include: { raza: true } },
            madre: { include: { raza: true } },
          },
        },
      },
    }),
    prisma.configuracionRancho.findFirst(),
  ]);

  if (!animal) notFound();

  const fotoFallback = imagenAnimal({
    fotoPrincipal: animal.fotoPrincipal,
    raza: animal.raza.nombre,
    categoria: animal.categoria,
  });
  const todasFotos = [
    ...(animal.fotoPrincipal ? [animal.fotoPrincipal] : [fotoFallback]),
    ...(animal.fotos ?? []),
  ];

  const wsp = config?.whatsapp?.replace(/\D/g, '');
  const mensajeWsp = encodeURIComponent(
    `Hola, me interesa el animal ${animal.nombre ?? animal.arete} (Arete ${animal.arete}) que vi en el catálogo del rancho.`
  );
  const linkWsp = wsp ? `https://wa.me/${wsp}?text=${mensajeWsp}` : null;

  return (
    <div className="container py-10">
      <Link href="/catalogo" className="text-sm text-rancho-pasto hover:underline">
        ← Volver al catálogo
      </Link>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8 mt-4">
        {/* GALERÍA */}
        <div>
          <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
            {todasFotos[0] ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={todasFotos[0]} alt={animal.nombre ?? animal.arete} className="object-cover w-full h-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-9xl text-muted-foreground/30">🐄</div>
            )}
          </div>
          {todasFotos.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-2">
              {todasFotos.slice(1).map((url, i) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img key={i} src={url} alt="" className="aspect-square object-cover rounded border border-border" />
              ))}
            </div>
          )}
        </div>

        {/* DATOS */}
        <div>
          <div className="flex items-start gap-3 mb-2">
            <span className={`px-3 py-1 rounded-md text-xs font-bold ${colorCalidad(animal.calidadGenetica)}`}>
              {etiquetaCalidad[animal.calidadGenetica]}
            </span>
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-secondary text-secondary-foreground">
              {etiquetaCategoria[animal.categoria]}
            </span>
            {animal.estatusVenta === 'RESERVADO' && (
              <span className="px-3 py-1 rounded-md text-xs font-semibold bg-yellow-100 text-yellow-800">
                Reservado
              </span>
            )}
          </div>

          <h1 className="font-serif text-4xl font-bold">{animal.nombre ?? animal.arete}</h1>
          <p className="text-sm text-muted-foreground mt-1">Arete: {animal.arete}</p>

          {animal.precioVenta != null && (
            <p className="mt-4 text-3xl font-bold text-rancho-pasto">
              {formatearMoneda(animal.precioVenta as unknown as number)}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <Dato label="Raza" valor={`${animal.raza.nombre}${animal.porcentajeRaza && animal.porcentajeRaza < 100 ? ` (${animal.porcentajeRaza}%)` : ''}`} />
            {animal.lineaGenetica && <Dato label="Línea genética" valor={animal.lineaGenetica.nombre} />}
            <Dato label="Sexo" valor={etiquetaSexo[animal.sexo]} />
            <Dato label="Edad" valor={calcularEdad(animal.fechaNacimiento)} />
            {animal.fechaNacimiento && <Dato label="Fecha nacimiento" valor={formatearFecha(animal.fechaNacimiento)} />}
            {animal.pesoActual != null && <Dato label="Peso actual" valor={`${animal.pesoActual} kg`} />}
            {animal.registroGenealogico && <Dato label="Registro genealógico" valor={animal.registroGenealogico} />}
          </dl>

          {animal.observaciones && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2">Descripción</h3>
              <p className="text-foreground/80 leading-relaxed">{animal.observaciones}</p>
            </div>
          )}

          {linkWsp && (
            <a
              href={linkWsp}
              target="_blank"
              rel="noreferrer"
              className="mt-6 block text-center rounded-md bg-rancho-pasto px-6 py-3 font-semibold text-white hover:bg-rancho-pasto/90"
            >
              💬 Contactar por WhatsApp
            </a>
          )}

          {animal.pedigreeUrl && (
            <a
              href={animal.pedigreeUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block text-center rounded-md border border-border px-6 py-3 font-semibold hover:bg-muted"
            >
              📄 Descargar pedigree (PDF)
            </a>
          )}
        </div>
      </div>

      {/* PEDIGREE */}
      {(animal.padre || animal.madre) && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold mb-4">Árbol genealógico</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <ArbolRama titulo="Padre" animal={animal.padre} />
            <ArbolRama titulo="Madre" animal={animal.madre} />
          </div>
        </section>
      )}
    </div>
  );
}

function Dato({ label, valor }: { label: string; valor: string | number }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="font-semibold mt-0.5">{valor}</dd>
    </div>
  );
}

type AnimalRama = {
  arete: string;
  nombre: string | null;
  calidadGenetica: string;
  registroGenealogico: string | null;
  raza: { nombre: string };
  padre?: AnimalRama | null;
  madre?: AnimalRama | null;
} | null;

function ArbolRama({ titulo, animal }: { titulo: string; animal: AnimalRama }) {
  if (!animal) {
    return (
      <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground text-sm">
        {titulo} no registrado
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{titulo}</p>
      <p className="font-bold text-lg mt-1">{animal.nombre ?? animal.arete}</p>
      <p className="text-sm text-foreground/80">{animal.raza.nombre}</p>
      {animal.registroGenealogico && (
        <p className="text-xs text-muted-foreground mt-1">Reg: {animal.registroGenealogico}</p>
      )}
      <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-bold ${colorCalidad(animal.calidadGenetica)}`}>
        {etiquetaCalidad[animal.calidadGenetica]}
      </span>

      {(animal.padre || animal.madre) && (
        <div className="mt-3 pl-4 border-l-2 border-border space-y-2">
          {animal.padre && (
            <div className="text-xs">
              <span className="text-muted-foreground">Padre:</span>{' '}
              <span className="font-medium">{animal.padre.nombre ?? animal.padre.arete}</span>
              <span className="text-muted-foreground"> — {animal.padre.raza.nombre}</span>
            </div>
          )}
          {animal.madre && (
            <div className="text-xs">
              <span className="text-muted-foreground">Madre:</span>{' '}
              <span className="font-medium">{animal.madre.nombre ?? animal.madre.arete}</span>
              <span className="text-muted-foreground"> — {animal.madre.raza.nombre}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
