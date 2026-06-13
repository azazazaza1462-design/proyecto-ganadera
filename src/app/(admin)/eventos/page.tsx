import { prisma } from '@/lib/prisma';
import EventosManager from './EventosManager';

export default async function EventosPage() {
  const eventos = await prisma.evento.findMany({
    include: {
      animal: { include: { raza: true } },
      creadoPor: { select: { nombre: true } },
    },
    orderBy: { fechaProgramada: 'asc' },
  });

  const animales = await prisma.animal.findMany({
    where: { activo: true },
    select: { id: true, arete: true, nombre: true },
    orderBy: { arete: 'asc' },
  });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-border">
        <div>
          <p className="text-xs uppercase tracking-widest text-rancho-pasto font-bold">Agenda del rancho</p>
          <h1 className="font-serif text-3xl font-bold mt-1">Calendario de eventos</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Consultas, vacunaciones, partos, transferencias de embrión, pesajes y toda la actividad del hato.
          </p>
        </div>
      </header>

      <EventosManager
        eventos={eventos.map((e) => ({
          ...e,
          fechaProgramada: e.fechaProgramada.toISOString(),
          fechaRealizada: e.fechaRealizada?.toISOString() ?? null,
        }))}
        animales={animales}
      />
    </div>
  );
}
