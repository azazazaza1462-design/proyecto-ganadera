import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import LineasManager from './LineasManager';

export default async function LineasGeneticasPage() {
  const session = await auth();
  const puedeCrear = session?.user.rol === 'ADMIN';
  const lineas = await prisma.lineaGenetica.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { animales: true } } },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">Líneas genéticas</h1>
        <p className="text-muted-foreground">Linajes y certificaciones que trabaja el rancho.</p>
      </header>
      <LineasManager lineas={lineas} puedeCrear={puedeCrear} />
    </div>
  );
}
