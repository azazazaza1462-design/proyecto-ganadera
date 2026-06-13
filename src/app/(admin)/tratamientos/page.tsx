import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import TratamientosManager from './TratamientosManager';

export default async function TratamientosPage() {
  const session = await auth();
  const verCostos = session?.user.rol === 'ADMIN';

  const [tratamientos, animales] = await Promise.all([
    prisma.tratamiento.findMany({
      include: {
        animal: { include: { raza: true } },
        aplicadoPor: { select: { nombre: true } },
      },
      orderBy: { fechaAplicacion: 'desc' },
    }),
    prisma.animal.findMany({
      where: { activo: true },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">Tratamientos</h1>
        <p className="text-muted-foreground">{tratamientos.length} tratamientos registrados.</p>
      </header>
      <TratamientosManager
        tratamientos={tratamientos.map((t) => ({
          ...t,
          fechaAplicacion: t.fechaAplicacion.toISOString(),
          costo: t.costo ? Number(t.costo) : null,
        }))}
        animales={animales}
        verCostos={verCostos}
      />
    </div>
  );
}
