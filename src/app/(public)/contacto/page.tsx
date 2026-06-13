import { prisma } from '@/lib/prisma';

export default async function ContactoPage() {
  const config = await prisma.configuracionRancho.findFirst();
  const wsp = config?.whatsapp?.replace(/\D/g, '');
  const mensaje = encodeURIComponent('Hola, me interesa conocer más sobre el rancho y los animales disponibles.');

  return (
    <div className="container py-12 max-w-4xl">
      <header>
        <h1 className="font-serif text-4xl font-bold">Contacto</h1>
        <p className="text-muted-foreground mt-2">Estamos para asesorarte en la selección de tu próximo animal.</p>
      </header>

      <div className="grid md:grid-cols-2 gap-8 mt-10">
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-bold">Datos de contacto</h2>
          <ul className="space-y-3 text-sm">
            {config?.direccion && (
              <li className="flex items-start gap-3">
                <span className="text-2xl">📍</span>
                <span>{config.direccion}</span>
              </li>
            )}
            {config?.telefono && (
              <li className="flex items-start gap-3">
                <span className="text-2xl">📞</span>
                <a href={`tel:${config.telefono}`} className="hover:text-rancho-pasto">{config.telefono}</a>
              </li>
            )}
            {config?.email && (
              <li className="flex items-start gap-3">
                <span className="text-2xl">✉️</span>
                <a href={`mailto:${config.email}`} className="hover:text-rancho-pasto">{config.email}</a>
              </li>
            )}
            {wsp && (
              <li className="flex items-start gap-3">
                <span className="text-2xl">💬</span>
                <a
                  href={`https://wa.me/${wsp}?text=${mensaje}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-rancho-pasto"
                >
                  Escríbenos por WhatsApp
                </a>
              </li>
            )}
          </ul>

          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">Síguenos</p>
            <div className="flex gap-3">
              {config?.facebook && (
                <a href={`https://facebook.com/${config.facebook}`} target="_blank" rel="noreferrer" className="text-2xl hover:text-rancho-pasto">
                  📘
                </a>
              )}
              {config?.instagram && (
                <a
                  href={`https://instagram.com/${config.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-2xl hover:text-rancho-pasto"
                >
                  📷
                </a>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-background p-6">
          <h2 className="font-serif text-xl font-bold mb-4">Envíanos un mensaje</h2>
          <form
            action={wsp ? `https://wa.me/${wsp}` : undefined}
            method="get"
            className="space-y-3"
          >
            <input
              required
              placeholder="Tu nombre"
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Tu email"
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Teléfono"
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            />
            <textarea
              name="text"
              required
              rows={5}
              placeholder="Cuéntanos qué animal o genética buscas…"
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded bg-rancho-pasto text-white py-2 font-semibold hover:bg-rancho-pasto/90"
            >
              {wsp ? 'Enviar por WhatsApp' : 'Enviar'}
            </button>
            <p className="text-xs text-muted-foreground text-center">
              Te responderemos en menos de 24 horas hábiles.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
