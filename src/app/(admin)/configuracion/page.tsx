import { prisma } from '@/lib/prisma';
import ConfiguracionForm from './ConfiguracionForm';

export default async function ConfiguracionPage() {
  const config = await prisma.configuracionRancho.findFirst();
  return (
    <div className="space-y-6 max-w-4xl">
      <header>
        <h1 className="font-serif text-3xl font-bold">Configuración del rancho</h1>
        <p className="text-muted-foreground">Datos que aparecen en el sitio público.</p>
      </header>
      <ConfiguracionForm config={config} />
    </div>
  );
}
