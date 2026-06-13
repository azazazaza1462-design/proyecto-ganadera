import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AnimalForm from '@/components/admin/AnimalForm';
import { Sexo } from '@prisma/client';

export default async function NuevoAnimalPage() {
  const session = await auth();
  const puedeVerPrecios = session?.user.rol === 'ADMIN';

  const [razas, lineas, machos, hembras] = await Promise.all([
    prisma.raza.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.lineaGenetica.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.animal.findMany({
      where: { sexo: Sexo.MACHO, activo: true },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
    prisma.animal.findMany({
      where: { sexo: Sexo.HEMBRA, activo: true },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
  ]);

  return (
    <div className="space-y-6 max-w-5xl">
      <header>
        <h1 className="font-serif text-3xl font-bold">Nuevo animal</h1>
        <p className="text-muted-foreground">Registra un nuevo bovino en el rancho.</p>
      </header>
      <AnimalForm
        modo="crear"
        razas={razas}
        lineas={lineas}
        posiblesPadres={machos}
        posiblesMadres={hembras}
        puedeVerPrecios={puedeVerPrecios}
      />
    </div>
  );
}
