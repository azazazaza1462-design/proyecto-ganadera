import { notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AnimalForm from '@/components/admin/AnimalForm';
import { Sexo } from '@prisma/client';

type Params = Promise<{ id: string }>;

export default async function EditarAnimalPage({ params }: { params: Params }) {
  const { id } = await params;
  const session = await auth();
  const puedeVerPrecios = session?.user.rol === 'ADMIN';

  const [animal, razas, lineas, machos, hembras] = await Promise.all([
    prisma.animal.findUnique({ where: { id } }),
    prisma.raza.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.lineaGenetica.findMany({ orderBy: { nombre: 'asc' } }),
    prisma.animal.findMany({
      where: { sexo: Sexo.MACHO, activo: true, NOT: { id } },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
    prisma.animal.findMany({
      where: { sexo: Sexo.HEMBRA, activo: true, NOT: { id } },
      select: { id: true, arete: true, nombre: true },
      orderBy: { arete: 'asc' },
    }),
  ]);

  if (!animal) notFound();

  return (
    <div className="space-y-6 max-w-5xl">
      <header>
        <h1 className="font-serif text-3xl font-bold">Editar {animal.nombre ?? animal.arete}</h1>
        <p className="text-muted-foreground">Arete {animal.arete}</p>
      </header>
      <AnimalForm
        modo="editar"
        animal={{
          ...animal,
          fechaNacimiento: animal.fechaNacimiento?.toISOString() ?? null,
          precioVenta: animal.precioVenta ? Number(animal.precioVenta) : null,
        }}
        razas={razas}
        lineas={lineas}
        posiblesPadres={machos}
        posiblesMadres={hembras}
        puedeVerPrecios={puedeVerPrecios}
      />
    </div>
  );
}
