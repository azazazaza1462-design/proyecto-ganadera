import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import EmbrionesManager from './EmbrionesManager';

export default async function EmbrionesPage() {
  const session = await auth();
  const puedeCrear = session?.user.rol === 'ADMIN' || session?.user.rol === 'VETERINARIO';
  const verCostos = session?.user.rol !== 'EMPLEADO';

  const [embriones, donadoras, sementales] = await Promise.all([
    prisma.embrion.findMany({
      include: {
        donadora: { include: { raza: true } },
        toro: { include: { raza: true } },
      },
      orderBy: { fechaProduccion: 'desc' },
    }),
    prisma.animal.findMany({
      where: { categoria: 'DONADORA', activo: true },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
    prisma.animal.findMany({
      where: { categoria: 'SEMENTAL', activo: true },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">Embriones</h1>
        <p className="text-muted-foreground">{embriones.length} embriones en inventario.</p>
      </header>
      <EmbrionesManager
        embriones={embriones.map((e) => ({
          ...e,
          fechaProduccion: e.fechaProduccion.toISOString(),
          costo: e.costo ? Number(e.costo) : null,
        }))}
        donadoras={donadoras}
        sementales={sementales}
        puedeCrear={puedeCrear}
        verCostos={verCostos}
      />
    </div>
  );
}
