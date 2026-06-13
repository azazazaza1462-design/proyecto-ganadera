import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermiso, respuestaSinPermiso } from '@/lib/permissions';

export async function GET() {
  const guard = await requirePermiso('reportes', 'ver');
  if (!guard.autorizado) return respuestaSinPermiso(guard.motivo!);

  const seisMesesAtras = new Date();
  seisMesesAtras.setMonth(seisMesesAtras.getMonth() - 6);

  // Diagnósticos de gestación de los últimos 6 meses
  const diagnosticos = await prisma.evento.findMany({
    where: {
      tipo: 'DIAGNOSTICO_GESTACION',
      completado: true,
      fechaRealizada: { gte: seisMesesAtras },
    },
    select: { fechaRealizada: true, resultado: true },
  });

  // Agrupar por mes
  const meses: Record<string, { mes: string; positivos: number; total: number }> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    meses[key] = { mes: key, positivos: 0, total: 0 };
  }

  diagnosticos.forEach((d) => {
    if (!d.fechaRealizada) return;
    const key = `${d.fechaRealizada.getFullYear()}-${String(d.fechaRealizada.getMonth() + 1).padStart(2, '0')}`;
    if (meses[key]) {
      meses[key].total++;
      if (d.resultado?.toUpperCase().includes('POSITIVO')) meses[key].positivos++;
    }
  });

  const serie = Object.values(meses).map((m) => ({
    ...m,
    tasa: m.total > 0 ? Math.round((m.positivos / m.total) * 100) : 0,
  }));

  return NextResponse.json({ serie });
}
