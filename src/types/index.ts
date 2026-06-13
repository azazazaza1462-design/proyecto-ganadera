import type {
  Animal,
  Raza,
  LineaGenetica,
  Embrion,
  Evento,
  Tratamiento,
  Pesaje,
  Usuario,
  ConfiguracionRancho,
} from '@prisma/client';

export type AnimalConRaza = Animal & {
  raza: Raza;
  lineaGenetica: LineaGenetica | null;
};

export type AnimalConPedigree = AnimalConRaza & {
  padre: AnimalConRaza | null;
  madre: AnimalConRaza | null;
};

export type AnimalCompleto = AnimalConPedigree & {
  eventos: Evento[];
  tratamientos: Tratamiento[];
  pesajes: Pesaje[];
};

export type EventoConAnimal = Evento & {
  animal: Animal & { raza: Raza };
  embrion: Embrion | null;
  receptora: Animal | null;
  creadoPor: { nombre: string } | null;
};

export type EmbrionCompleto = Embrion & {
  donadora: Animal & { raza: Raza };
  toro: (Animal & { raza: Raza }) | null;
};

export type TratamientoConAnimal = Tratamiento & {
  animal: Animal & { raza: Raza };
  aplicadoPor: { nombre: string } | null;
};

export type {
  Animal,
  Raza,
  LineaGenetica,
  Embrion,
  Evento,
  Tratamiento,
  Pesaje,
  Usuario,
  ConfiguracionRancho,
};
