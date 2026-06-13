import { prisma } from '@/lib/prisma';
import UsuariosManager from './UsuariosManager';

export default async function UsuariosPage() {
  const usuarios = await prisma.usuario.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, email: true, nombre: true, rol: true, activo: true, telefono: true },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold">Usuarios</h1>
        <p className="text-muted-foreground">{usuarios.length} usuarios registrados.</p>
      </header>
      <UsuariosManager usuarios={usuarios} />
    </div>
  );
}
