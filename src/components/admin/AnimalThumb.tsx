'use client';

import { useState } from 'react';
import { imagenAnimal, gradienteAnimal } from '@/lib/animal-images';
import { CowIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

type Props = {
  fotoPrincipal?: string | null;
  raza?: string | null;
  categoria?: string | null;
  alt?: string;
  className?: string;
};

export default function AnimalThumb({ fotoPrincipal, raza, categoria, alt, className }: Props) {
  const [error, setError] = useState(false);
  const src = error ? null : imagenAnimal({ fotoPrincipal, raza, categoria });
  const gradiente = gradienteAnimal(raza);

  return (
    <div className={cn('relative shrink-0 overflow-hidden rounded-lg bg-gradient-to-br', gradiente, className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? ''}
          loading="lazy"
          onError={() => setError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <CowIcon className="h-1/2 w-1/2 text-white/80" />
        </div>
      )}
    </div>
  );
}
