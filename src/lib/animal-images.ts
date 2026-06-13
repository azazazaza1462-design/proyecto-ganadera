// Imágenes de fallback por raza / categoría — sirven cuando un animal no tiene fotoPrincipal.
// Se usan URLs estables de Unsplash (servidas vía CDN, optimizables por next/image).

// URLs verificadas (HTTP 200). Si Unsplash llegara a fallar, AnimalCard degrada
// automáticamente a la ilustración SVG local mediante onError — nunca queda roto.
const IMG = {
  pastura: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=900&q=80',
  negro: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=900&q=80',
  rojizo: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?w=900&q=80',
  wagyu: 'https://images.unsplash.com/photo-1597393353415-b3730f3719fe?w=900&q=80',
  blancoNegro: 'https://images.unsplash.com/photo-1518562180175-34a163b1a9a6?w=900&q=80',
} as const;

const RAZA_IMAGENES: Record<string, string> = {
  Brahman: IMG.pastura,
  Brangus: IMG.rojizo,
  Angus: IMG.negro,
  Charolais: IMG.blancoNegro,
  Wagyu: IMG.wagyu,
  Beefmaster: IMG.pastura,
  Hereford: IMG.rojizo,
  Holstein: IMG.blancoNegro,
};

const CATEGORIA_IMAGENES: Record<string, string> = {
  SEMENTAL: IMG.wagyu,
  DONADORA: IMG.negro,
  RECEPTORA: IMG.pastura,
  CRIA: IMG.rojizo,
  NOVILLA: IMG.rojizo,
  ENGORDA: IMG.pastura,
};

const FALLBACK_GENERICO = IMG.rojizo;

export function imagenAnimal(args: {
  fotoPrincipal?: string | null;
  raza?: string | null;
  categoria?: string | null;
}): string {
  if (args.fotoPrincipal) return args.fotoPrincipal;
  if (args.raza && RAZA_IMAGENES[args.raza]) return RAZA_IMAGENES[args.raza];
  if (args.categoria && CATEGORIA_IMAGENES[args.categoria]) return CATEGORIA_IMAGENES[args.categoria];
  return FALLBACK_GENERICO;
}

// Gradiente decorativo por raza (para badges, headers, fallbacks visuales)
export const gradientePorRaza: Record<string, string> = {
  Brahman: 'from-stone-200 via-stone-300 to-stone-400',
  Brangus: 'from-zinc-700 via-zinc-800 to-zinc-900',
  Angus: 'from-neutral-800 via-neutral-900 to-black',
  Charolais: 'from-amber-50 via-stone-100 to-stone-200',
  Wagyu: 'from-rose-900 via-red-900 to-stone-900',
  Beefmaster: 'from-amber-700 via-orange-800 to-red-900',
  Hereford: 'from-amber-200 via-orange-300 to-red-400',
  Holstein: 'from-slate-100 via-slate-200 to-slate-700',
};

export function gradienteAnimal(raza?: string | null): string {
  if (raza && gradientePorRaza[raza]) return gradientePorRaza[raza];
  return 'from-rancho-pasto/30 via-rancho-tierra/20 to-rancho-oro/30';
}
