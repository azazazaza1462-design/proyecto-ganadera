'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  formatearMoneda,
  etiquetaCategoria,
  etiquetaCalidad,
  colorCalidad,
  calcularEdad,
} from '@/lib/utils';
import { imagenAnimal, gradienteAnimal } from '@/lib/animal-images';

type Props = {
  animal: {
    id: string;
    arete: string;
    nombre: string | null;
    sexo: string;
    categoria: string;
    calidadGenetica: string;
    precioVenta: unknown;
    fotoPrincipal: string | null;
    fechaNacimiento?: Date | string | null;
    raza: { nombre: string };
  };
};

export default function AnimalCard({ animal }: Props) {
  const [imgError, setImgError] = useState(false);
  const src = imgError
    ? null
    : imagenAnimal({
        fotoPrincipal: animal.fotoPrincipal,
        raza: animal.raza.nombre,
        categoria: animal.categoria,
      });
  const gradiente = gradienteAnimal(animal.raza.nombre);
  const sexoIcon = animal.sexo === 'MACHO' ? '♂' : '♀';
  const sexoColor = animal.sexo === 'MACHO' ? 'bg-blue-500/90' : 'bg-pink-500/90';

  return (
    <Link
      href={`/catalogo/${animal.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm hover:shadow-xl hover:border-rancho-oro/50 transition-all duration-300 hover:-translate-y-1"
    >
      <div className={`aspect-[4/3] relative overflow-hidden bg-gradient-to-br ${gradiente}`}>
        {src ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={src}
            alt={animal.nombre ?? animal.arete}
            onError={() => setImgError(true)}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg
              viewBox="0 0 64 64"
              className="w-24 h-24 text-white/80 drop-shadow"
              fill="currentColor"
              aria-hidden
            >
              <path d="M32 8c-2 0-4 .5-5.5 1.5C25 9 23 9 21 9.5c-3 1-5 3-6 6-1 0-2 1-2 2.5s1 2.5 2 2.5v3c0 6 4 11 10 12.5v6.5c0 2 1.5 3.5 3.5 3.5h7c2 0 3.5-1.5 3.5-3.5V36c6-1.5 10-6.5 10-12.5v-3c1 0 2-1 2-2.5s-1-2.5-2-2.5c-1-3-3-5-6-6-2-.5-4-.5-5.5 0C36 8.5 34 8 32 8zm-7 13a2 2 0 110 4 2 2 0 010-4zm14 0a2 2 0 110 4 2 2 0 010-4zm-7 9c2 0 3.5 1 3.5 2.5S33.5 35 32 35s-3.5-1-3.5-2.5S30 30 32 30z" />
            </svg>
          </div>
        )}

        {/* Overlay gradient para legibilidad */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Badges superpuestos */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className={`${sexoColor} text-white text-xs font-bold px-2 py-0.5 rounded-md shadow`}>
            {sexoIcon} {animal.sexo === 'MACHO' ? 'Macho' : 'Hembra'}
          </span>
        </div>
        <span
          className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-xs font-bold shadow ${colorCalidad(animal.calidadGenetica)}`}
        >
          ★ {etiquetaCalidad[animal.calidadGenetica]}
        </span>

        {/* Categoría flotante en la parte inferior */}
        <span className="absolute bottom-2 left-2 bg-white/90 backdrop-blur text-rancho-carbon text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
          {etiquetaCategoria[animal.categoria]}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div>
          <h3 className="font-serif text-lg font-bold leading-tight group-hover:text-rancho-pasto transition-colors">
            {animal.nombre ?? animal.arete}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Arete <span className="font-mono font-semibold">{animal.arete}</span>
          </p>
        </div>

        <div className="mt-2 flex items-center gap-2 text-sm flex-wrap">
          <span className="font-semibold text-rancho-tierra">{animal.raza.nombre}</span>
          {animal.fechaNacimiento && (
            <>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{calcularEdad(animal.fechaNacimiento)}</span>
            </>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between border-t border-border/40 mt-3">
          <div className="pt-3">
            {animal.precioVenta != null ? (
              <>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Precio</p>
                <p className="text-xl font-bold text-rancho-pasto leading-none">
                  {formatearMoneda(animal.precioVenta as number | string)}
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground italic">Consultar precio</p>
            )}
          </div>
          <span className="pt-3 text-sm font-semibold text-rancho-pasto group-hover:translate-x-1 transition-transform">
            Ver ficha →
          </span>
        </div>
      </div>
    </Link>
  );
}
