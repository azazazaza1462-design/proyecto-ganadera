import { prisma } from '@/lib/prisma';

export default async function NosotrosPage() {
  const config = await prisma.configuracionRancho.findFirst();

  return (
    <article className="container py-12 max-w-4xl">
      <h1 className="font-serif text-4xl font-bold">Nosotros</h1>
      <p className="text-muted-foreground mt-2">
        {config?.descripcion ?? 'Genética bovina premium en México.'}
      </p>

      {config?.historia && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-bold mb-3">Nuestra historia</h2>
          <p className="text-foreground/80 leading-relaxed whitespace-pre-line">{config.historia}</p>
        </section>
      )}

      {config?.mision && (
        <section className="mt-10 bg-rancho-pasto/10 border-l-4 border-rancho-pasto p-6 rounded-r-lg">
          <h2 className="font-serif text-2xl font-bold mb-2 text-rancho-pasto">Misión</h2>
          <p className="text-foreground/80 leading-relaxed">{config.mision}</p>
        </section>
      )}

      <section className="mt-12 grid sm:grid-cols-3 gap-4">
        <Tarjeta icono="🧬" titulo="Genética verificada" texto="Trabajamos solo con animales con pedigree y registro asociativo comprobado." />
        <Tarjeta icono="🏆" titulo="Clientes en todo México" texto="Hemos colocado ganado en ranchos de más de 10 estados del país." />
        <Tarjeta icono="🤝" titulo="Asesoría incluida" texto="Acompañamos al comprador en la integración del animal a su hato." />
      </section>
    </article>
  );
}

function Tarjeta({ icono, titulo, texto }: { icono: string; titulo: string; texto: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <div className="text-3xl mb-2">{icono}</div>
      <h3 className="font-bold">{titulo}</h3>
      <p className="text-sm text-muted-foreground mt-1">{texto}</p>
    </div>
  );
}
