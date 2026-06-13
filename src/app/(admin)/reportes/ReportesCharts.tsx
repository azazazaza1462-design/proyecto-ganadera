'use client';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';
import { formatearMoneda, etiquetaCalidad } from '@/lib/utils';

const COLORS = ['#5C8A3A', '#C9A24A', '#8B5E3C', '#2B2118', '#7e6d2f', '#a47148'];

type Props = {
  porRaza: { raza: string; total: number }[];
  porCalidad: { calidad: string; total: number }[];
  topDonadoras: { nombre: string; raza: string; crias: number; embriones: number; total: number }[];
  costos: { arete: string; nombre: string | null; raza: string; costoTotal: number }[];
  seriePrenez: { mes: string; tasa: number }[];
  partosUltimos180: number;
};

export default function ReportesCharts({ porRaza, porCalidad, topDonadoras, costos, seriePrenez, partosUltimos180 }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Kpi titulo="Partos últimos 180 días" valor={partosUltimos180} icono="👶" />
        <Kpi titulo="Top donadora" valor={topDonadoras[0]?.nombre ?? '—'} icono="👑" />
        <Kpi
          titulo="Tasa preñez último mes"
          valor={`${seriePrenez[seriePrenez.length - 1]?.tasa ?? 0}%`}
          icono="📈"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* TASA PREÑEZ */}
        <Tarjeta titulo="Tasa de preñez por mes (%)">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={seriePrenez}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="mes" fontSize={11} />
              <YAxis fontSize={11} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="tasa" stroke="#5C8A3A" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </Tarjeta>

        {/* RAZA */}
        <Tarjeta titulo="Distribución por raza">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={porRaza}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="raza" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Bar dataKey="total" fill="#5C8A3A" />
            </BarChart>
          </ResponsiveContainer>
        </Tarjeta>

        {/* CALIDAD */}
        <Tarjeta titulo="Distribución por calidad genética">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={porCalidad.map((c) => ({ name: etiquetaCalidad[c.calidad] ?? c.calidad, value: c.total }))}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {porCalidad.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Tarjeta>

        {/* TOP DONADORAS */}
        <Tarjeta titulo="Top donadoras (crías + embriones)">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topDonadoras} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis type="number" fontSize={11} />
              <YAxis dataKey="nombre" type="category" fontSize={11} width={120} />
              <Tooltip />
              <Legend />
              <Bar dataKey="crias" stackId="a" fill="#5C8A3A" name="Crías" />
              <Bar dataKey="embriones" stackId="a" fill="#C9A24A" name="Embriones" />
            </BarChart>
          </ResponsiveContainer>
        </Tarjeta>
      </div>

      {/* COSTOS */}
      <Tarjeta titulo="Top 10 animales por costo de tratamientos">
        {costos.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No hay tratamientos con costo registrado.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-3 py-2">Arete</th>
                <th className="px-3 py-2">Nombre</th>
                <th className="px-3 py-2">Raza</th>
                <th className="px-3 py-2 text-right">Costo total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {costos.map((c) => (
                <tr key={c.arete}>
                  <td className="px-3 py-2 font-mono">{c.arete}</td>
                  <td className="px-3 py-2">{c.nombre ?? '—'}</td>
                  <td className="px-3 py-2">{c.raza}</td>
                  <td className="px-3 py-2 text-right font-bold text-rancho-pasto">{formatearMoneda(c.costoTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Tarjeta>
    </div>
  );
}

function Tarjeta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <h3 className="font-serif text-lg font-bold mb-4">{titulo}</h3>
      {children}
    </div>
  );
}

function Kpi({ titulo, valor, icono }: { titulo: string; valor: string | number; icono: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{titulo}</p>
        <span className="text-2xl">{icono}</span>
      </div>
      <p className="mt-2 text-2xl font-bold truncate">{valor}</p>
    </div>
  );
}
