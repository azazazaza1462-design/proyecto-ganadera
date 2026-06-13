import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import RazasManager from './RazasManager';

export default async function RazasPage() {
  const session = await auth();
  const puedeCrear = session?.user.rol === 'ADMIN';
  const razas = await prisma.raza.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { animales: true } } },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">Razas</h1>
        <p className="text-muted-foreground">Catálogo de razas que maneja el rancho.</p>
      </header>
      <RazasManager razas={razas} puedeCrear={puedeCrear} />
    </div>
  );
}
