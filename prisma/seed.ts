import { PrismaClient, Rol, Sexo, CategoriaAnimal, EstatusReproductivo, EstatusVenta, CalidadGenetica, EstatusEmbrion, TipoEvento } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function diasDesdeHoy(dias: number): Date {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return fecha;
}

async function main() {
  console.log('🌱 Iniciando seed del rancho...');

  // ====== Limpiar datos existentes (orden importante por FKs) ======
  await prisma.evento.deleteMany();
  await prisma.tratamiento.deleteMany();
  await prisma.pesaje.deleteMany();
  await prisma.embrion.deleteMany();
  await prisma.animal.deleteMany();
  await prisma.lineaGenetica.deleteMany();
  await prisma.raza.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.configuracionRancho.deleteMany();

  // ====== USUARIOS ======
  console.log('👤 Creando usuarios...');
  const hashAdmin = await bcrypt.hash('admin123', 10);
  const hashEmpleado = await bcrypt.hash('empleado123', 10);
  const hashVet = await bcrypt.hash('vet123', 10);

  const admin = await prisma.usuario.create({
    data: {
      email: 'admin@rancho.com',
      nombre: 'Don José Ramírez',
      password: hashAdmin,
      rol: Rol.ADMIN,
      telefono: '+52 999 100 0001',
    },
  });

  const empleado = await prisma.usuario.create({
    data: {
      email: 'empleado@rancho.com',
      nombre: 'Pedro Vaquero',
      password: hashEmpleado,
      rol: Rol.EMPLEADO,
      telefono: '+52 999 100 0002',
    },
  });

  const veterinario = await prisma.usuario.create({
    data: {
      email: 'veterinario@rancho.com',
      nombre: 'Dra. María González MVZ',
      password: hashVet,
      rol: Rol.VETERINARIO,
      telefono: '+52 999 100 0003',
    },
  });

  // ====== RAZAS ======
  console.log('🐄 Creando razas...');
  const brahman = await prisma.raza.create({
    data: {
      nombre: 'Brahman',
      origen: 'India / Estados Unidos',
      descripcion: 'Raza cebuína por excelencia, reconocida por su altísima resistencia al calor, humedad y parásitos. Es la base genética de la ganadería tropical en México.',
      caracteristicas: 'Giba prominente, papada amplia, orejas largas y caídas. Pelaje gris claro, blanco o rojo. Excelente longevidad reproductiva.',
    },
  });

  const brangus = await prisma.raza.create({
    data: {
      nombre: 'Brangus',
      origen: 'Estados Unidos',
      descripcion: 'Cruza estabilizada de 3/8 Brahman y 5/8 Angus. Combina la rusticidad del cebú con la calidad de carne del Angus.',
      caracteristicas: 'Pelaje negro, sin cuernos (acorne), buen desarrollo muscular y excelente fertilidad.',
    },
  });

  const angus = await prisma.raza.create({
    data: {
      nombre: 'Angus',
      origen: 'Escocia',
      descripcion: 'Reconocida mundialmente por la marmoleo y calidad superior de carne. Demanda premium en mercados internacionales.',
      caracteristicas: 'Negro o rojo, acorne, talla mediana, muy fértil y precoz. Carne con marmoleo intramuscular excepcional.',
    },
  });

  const charolais = await prisma.raza.create({
    data: {
      nombre: 'Charolais',
      origen: 'Francia',
      descripcion: 'Raza europea de doble propósito orientada a producción cárnica. Excelente desarrollo muscular y rápido crecimiento.',
      caracteristicas: 'Pelaje blanco crema, talla grande, gran capacidad de ganancia diaria de peso. Ideal como mejorador en cruzamientos.',
    },
  });

  const wagyu = await prisma.raza.create({
    data: {
      nombre: 'Wagyu',
      origen: 'Japón',
      descripcion: 'La raza de mayor valor por kilo en el mundo. Su carne presenta el marmoleo más alto, codiciada en alta gastronomía.',
      caracteristicas: 'Pelaje negro, talla mediana, crecimiento lento pero carne ultrapremium. Producción enfocada en mercados de lujo.',
    },
  });

  const beefmaster = await prisma.raza.create({
    data: {
      nombre: 'Beefmaster',
      origen: 'Estados Unidos',
      descripcion: 'Compuesta de 1/2 Brahman, 1/4 Hereford y 1/4 Shorthorn. Diseñada para los seis pilares: peso, fertilidad, conformación, rusticidad, temperamento y producción láctea.',
      caracteristicas: 'Pelaje variado (rojo predominante), excelente adaptación a climas extremos, hembras muy maternales.',
    },
  });

  // ====== LÍNEAS GENÉTICAS ======
  console.log('🧬 Creando líneas genéticas...');
  const lineaJDH = await prisma.lineaGenetica.create({
    data: {
      nombre: 'JDH (J.D. Hudgins)',
      descripcion: 'Línea Brahman gris originada en Texas, referencia mundial. Reconocida por su tipo refinado y consistencia genética.',
      origen: 'Texas, Estados Unidos',
      certificacion: 'ABBA (American Brahman Breeders Association)',
    },
  });

  const lineaPolledHerd = await prisma.lineaGenetica.create({
    data: {
      nombre: 'Polled Brangus Elite',
      descripcion: 'Línea selecta de Brangus acorne con énfasis en habilidad materna y carne premium.',
      origen: 'Argentina / Estados Unidos',
      certificacion: 'IBBA (International Brangus Breeders Association)',
    },
  });

  const lineaWagyuKuro = await prisma.lineaGenetica.create({
    data: {
      nombre: 'Kuroge Washu — Tajima',
      descripcion: 'Línea Wagyu Tajima de máxima pureza, base genética del famoso Kobe beef.',
      origen: 'Hyogo, Japón',
      certificacion: 'Japanese Wagyu Registry',
    },
  });

  // ====== ANIMALES ======
  console.log('🐂 Creando animales...');

  // --- 2 Sementales (machos ELITE) ---
  const sementalBrahman = await prisma.animal.create({
    data: {
      arete: 'TORO-001',
      nombre: 'Emperador JDH',
      sexo: Sexo.MACHO,
      categoria: CategoriaAnimal.SEMENTAL,
      fechaNacimiento: new Date('2020-03-15'),
      razaId: brahman.id,
      lineaGeneticaId: lineaJDH.id,
      calidadGenetica: CalidadGenetica.ELITE,
      registroGenealogico: 'ABBA-9876543',
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Sementales',
      pesoActual: 1050,
      condicionCorporal: 4.5,
      observaciones: 'Semental fundacional del rancho. Hijo de Mr. JDH Manso 100/3. Toro con probada superioridad genética.',
    },
  });

  const sementalAngus = await prisma.animal.create({
    data: {
      arete: 'TORO-002',
      nombre: 'Black Star',
      sexo: Sexo.MACHO,
      categoria: CategoriaAnimal.SEMENTAL,
      fechaNacimiento: new Date('2021-01-20'),
      razaId: angus.id,
      calidadGenetica: CalidadGenetica.ELITE,
      registroGenealogico: 'AAA-20567891',
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Sementales',
      pesoActual: 920,
      condicionCorporal: 4.5,
      observaciones: 'Semental Angus negro importado. EPDs sobresalientes en marmoleo y crecimiento.',
    },
  });

  // --- 4 Donadoras ELITE (hembras) ---
  const donadora1 = await prisma.animal.create({
    data: {
      arete: 'DON-001',
      nombre: 'Princesa Real',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.DONADORA,
      fechaNacimiento: new Date('2019-05-10'),
      razaId: brahman.id,
      lineaGeneticaId: lineaJDH.id,
      calidadGenetica: CalidadGenetica.ELITE,
      registroGenealogico: 'ABBA-9876111',
      estatusReproductivo: EstatusReproductivo.DESCANSO,
      ubicacion: 'Potrero Donadoras',
      pesoActual: 620,
      condicionCorporal: 4.0,
      observaciones: 'Donadora estrella. Ha producido más de 30 embriones de calidad 1.',
    },
  });

  const donadora2 = await prisma.animal.create({
    data: {
      arete: 'DON-002',
      nombre: 'Reina Negra',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.DONADORA,
      fechaNacimiento: new Date('2019-09-22'),
      razaId: brangus.id,
      lineaGeneticaId: lineaPolledHerd.id,
      calidadGenetica: CalidadGenetica.ELITE,
      registroGenealogico: 'IBBA-R450082',
      estatusReproductivo: EstatusReproductivo.EN_SINCRONIZACION,
      ubicacion: 'Potrero Donadoras',
      pesoActual: 590,
      condicionCorporal: 4.0,
    },
  });

  const donadora3 = await prisma.animal.create({
    data: {
      arete: 'DON-003',
      nombre: 'Hanako',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.DONADORA,
      fechaNacimiento: new Date('2020-02-14'),
      razaId: wagyu.id,
      lineaGeneticaId: lineaWagyuKuro.id,
      calidadGenetica: CalidadGenetica.ELITE,
      registroGenealogico: 'JWR-7821',
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Donadoras',
      pesoActual: 480,
      condicionCorporal: 4.0,
      observaciones: 'Hembra Wagyu pura sangre. Genética verificada por ADN.',
    },
  });

  const donadora4 = await prisma.animal.create({
    data: {
      arete: 'DON-004',
      nombre: 'Esmeralda',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.DONADORA,
      fechaNacimiento: new Date('2018-08-03'),
      razaId: brahman.id,
      lineaGeneticaId: lineaJDH.id,
      calidadGenetica: CalidadGenetica.ELITE,
      registroGenealogico: 'ABBA-9876222',
      estatusReproductivo: EstatusReproductivo.DESCANSO,
      ubicacion: 'Potrero Donadoras',
      pesoActual: 645,
      condicionCorporal: 3.5,
    },
  });

  // --- 8 Receptoras (hembras MEDIA/COMERCIAL) ---
  const receptora1 = await prisma.animal.create({
    data: {
      arete: 'REC-101',
      nombre: 'Lupita',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2020-04-18'),
      razaId: beefmaster.id,
      calidadGenetica: CalidadGenetica.COMERCIAL,
      estatusReproductivo: EstatusReproductivo.PRENADA_CONFIRMADA,
      ubicacion: 'Potrero Receptoras Norte',
      pesoActual: 510,
      condicionCorporal: 3.5,
    },
  });

  const receptora2 = await prisma.animal.create({
    data: {
      arete: 'REC-102',
      nombre: 'Manchas',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2019-11-30'),
      razaId: charolais.id,
      calidadGenetica: CalidadGenetica.MEDIA,
      estatusReproductivo: EstatusReproductivo.GESTACION_MEDIA,
      ubicacion: 'Potrero Receptoras Norte',
      pesoActual: 540,
      condicionCorporal: 3.5,
    },
  });

  const receptora3 = await prisma.animal.create({
    data: {
      arete: 'REC-103',
      nombre: 'Canela',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2021-01-25'),
      razaId: brahman.id,
      calidadGenetica: CalidadGenetica.COMERCIAL,
      estatusReproductivo: EstatusReproductivo.TRANSFERIDA,
      ubicacion: 'Potrero Receptoras Norte',
      pesoActual: 470,
      condicionCorporal: 3.5,
    },
  });

  const receptora4 = await prisma.animal.create({
    data: {
      arete: 'REC-104',
      nombre: 'Estrella',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2020-07-12'),
      razaId: beefmaster.id,
      calidadGenetica: CalidadGenetica.MEDIA,
      estatusReproductivo: EstatusReproductivo.LACTANDO,
      ubicacion: 'Potrero Maternidad',
      pesoActual: 495,
      condicionCorporal: 3.0,
    },
  });

  const receptora5 = await prisma.animal.create({
    data: {
      arete: 'REC-105',
      nombre: 'Morena',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2019-06-05'),
      razaId: brahman.id,
      calidadGenetica: CalidadGenetica.COMERCIAL,
      estatusReproductivo: EstatusReproductivo.GESTACION_TARDIA,
      ubicacion: 'Potrero Receptoras Sur',
      pesoActual: 525,
      condicionCorporal: 3.5,
    },
  });

  const receptora6 = await prisma.animal.create({
    data: {
      arete: 'REC-106',
      nombre: 'Pinta',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2020-09-08'),
      razaId: charolais.id,
      calidadGenetica: CalidadGenetica.MEDIA,
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Receptoras Sur',
      pesoActual: 530,
      condicionCorporal: 3.5,
    },
  });

  const receptora7 = await prisma.animal.create({
    data: {
      arete: 'REC-107',
      nombre: 'Blanquita',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2020-12-20'),
      razaId: charolais.id,
      calidadGenetica: CalidadGenetica.COMERCIAL,
      estatusReproductivo: EstatusReproductivo.EN_SINCRONIZACION,
      ubicacion: 'Potrero Receptoras Sur',
      pesoActual: 505,
      condicionCorporal: 3.5,
    },
  });

  const receptora8 = await prisma.animal.create({
    data: {
      arete: 'REC-108',
      nombre: 'Sombra',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.RECEPTORA,
      fechaNacimiento: new Date('2019-03-15'),
      razaId: brahman.id,
      calidadGenetica: CalidadGenetica.COMERCIAL,
      estatusReproductivo: EstatusReproductivo.PROXIMA_PARTO,
      ubicacion: 'Potrero Maternidad',
      pesoActual: 555,
      condicionCorporal: 3.5,
    },
  });

  // --- 4 Crías (descendientes de donadoras × sementales) ---
  const cria1 = await prisma.animal.create({
    data: {
      arete: 'CRIA-2025-001',
      nombre: 'Príncipe JDH',
      sexo: Sexo.MACHO,
      categoria: CategoriaAnimal.CRIA,
      fechaNacimiento: diasDesdeHoy(-180),
      razaId: brahman.id,
      lineaGeneticaId: lineaJDH.id,
      calidadGenetica: CalidadGenetica.ALTA,
      padreId: sementalBrahman.id,
      madreId: donadora1.id,
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Crías',
      pesoActual: 195,
      condicionCorporal: 3.5,
      observaciones: 'Cría producto de transferencia embrionaria. Padre y madre élite.',
    },
  });

  const cria2 = await prisma.animal.create({
    data: {
      arete: 'CRIA-2025-002',
      nombre: 'Joya',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.CRIA,
      fechaNacimiento: diasDesdeHoy(-120),
      razaId: brangus.id,
      lineaGeneticaId: lineaPolledHerd.id,
      calidadGenetica: CalidadGenetica.ALTA,
      padreId: sementalAngus.id,
      madreId: donadora2.id,
      porcentajeRaza: 50,
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Crías',
      pesoActual: 145,
      condicionCorporal: 3.5,
    },
  });

  const cria3 = await prisma.animal.create({
    data: {
      arete: 'CRIA-2025-003',
      nombre: 'Sakura',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.CRIA,
      fechaNacimiento: diasDesdeHoy(-90),
      razaId: wagyu.id,
      lineaGeneticaId: lineaWagyuKuro.id,
      calidadGenetica: CalidadGenetica.ELITE,
      madreId: donadora3.id,
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Crías',
      pesoActual: 95,
      condicionCorporal: 3.5,
      observaciones: 'Wagyu puro, padre semen importado de Japón.',
    },
  });

  const cria4 = await prisma.animal.create({
    data: {
      arete: 'CRIA-2024-008',
      nombre: 'Coronel',
      sexo: Sexo.MACHO,
      categoria: CategoriaAnimal.CRIA,
      fechaNacimiento: diasDesdeHoy(-300),
      razaId: brahman.id,
      lineaGeneticaId: lineaJDH.id,
      calidadGenetica: CalidadGenetica.ALTA,
      padreId: sementalBrahman.id,
      madreId: donadora4.id,
      estatusReproductivo: EstatusReproductivo.VACIA,
      ubicacion: 'Potrero Destete',
      pesoActual: 295,
      condicionCorporal: 3.5,
    },
  });

  // --- 2 Novillas en venta ---
  const novilla1 = await prisma.animal.create({
    data: {
      arete: 'NOV-2024-015',
      nombre: 'Diamante',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.NOVILLA,
      fechaNacimiento: new Date('2023-08-10'),
      razaId: brahman.id,
      lineaGeneticaId: lineaJDH.id,
      calidadGenetica: CalidadGenetica.ALTA,
      registroGenealogico: 'ABBA-9877001',
      padreId: sementalBrahman.id,
      madreId: donadora1.id,
      estatusReproductivo: EstatusReproductivo.VACIA,
      estatusVenta: EstatusVenta.DISPONIBLE,
      precioVenta: 75000,
      ubicacion: 'Potrero Vitrina',
      pesoActual: 380,
      condicionCorporal: 4.0,
      fotoPrincipal: '/uploads/demo-diamante.jpg',
      observaciones: 'Novilla pie de cría con genética élite. Lista para iniciar reproducción.',
    },
  });

  const novilla2 = await prisma.animal.create({
    data: {
      arete: 'NOV-2024-016',
      nombre: 'Cleopatra',
      sexo: Sexo.HEMBRA,
      categoria: CategoriaAnimal.NOVILLA,
      fechaNacimiento: new Date('2023-10-22'),
      razaId: brangus.id,
      lineaGeneticaId: lineaPolledHerd.id,
      calidadGenetica: CalidadGenetica.ALTA,
      registroGenealogico: 'IBBA-R450500',
      padreId: sementalAngus.id,
      madreId: donadora2.id,
      porcentajeRaza: 50,
      estatusReproductivo: EstatusReproductivo.VACIA,
      estatusVenta: EstatusVenta.DISPONIBLE,
      precioVenta: 68000,
      ubicacion: 'Potrero Vitrina',
      pesoActual: 360,
      condicionCorporal: 4.0,
      fotoPrincipal: '/uploads/demo-cleopatra.jpg',
      observaciones: 'Brangus negra acorne, excelente conformación.',
    },
  });

  // ====== EMBRIONES ======
  console.log('🧊 Creando embriones...');
  await prisma.embrion.createMany({
    data: [
      {
        codigo: 'EMB-001',
        donadoraId: donadora1.id,
        toroId: sementalBrahman.id,
        fechaProduccion: diasDesdeHoy(-60),
        calidad: 'Grado 1',
        ubicacionTermo: 'Termo A — Caña 1, Posición 3',
        costo: 4500,
        estatus: EstatusEmbrion.DISPONIBLE,
        observaciones: 'Embrión congelado, viable.',
      },
      {
        codigo: 'EMB-002',
        donadoraId: donadora1.id,
        toroId: sementalBrahman.id,
        fechaProduccion: diasDesdeHoy(-60),
        calidad: 'Grado 1',
        ubicacionTermo: 'Termo A — Caña 1, Posición 4',
        costo: 4500,
        estatus: EstatusEmbrion.DISPONIBLE,
      },
      {
        codigo: 'EMB-003',
        donadoraId: donadora2.id,
        toroId: sementalAngus.id,
        fechaProduccion: diasDesdeHoy(-45),
        calidad: 'Grado 1',
        ubicacionTermo: 'Termo A — Caña 2, Posición 1',
        costo: 5000,
        estatus: EstatusEmbrion.DISPONIBLE,
      },
      {
        codigo: 'EMB-004',
        donadoraId: donadora3.id,
        toroExterno: 'Tajima Hirashige (Japón) — Importado',
        fechaProduccion: diasDesdeHoy(-90),
        calidad: 'Grado 1',
        ubicacionTermo: 'Termo B — Caña 1, Posición 1',
        costo: 12000,
        estatus: EstatusEmbrion.DISPONIBLE,
        observaciones: 'Embrión Wagyu puro con semen importado de Japón.',
      },
      {
        codigo: 'EMB-005',
        donadoraId: donadora4.id,
        toroId: sementalBrahman.id,
        fechaProduccion: diasDesdeHoy(-30),
        calidad: 'Grado 2',
        ubicacionTermo: 'Termo A — Caña 1, Posición 5',
        costo: 3500,
        estatus: EstatusEmbrion.DISPONIBLE,
      },
    ],
  });

  // ====== EVENTOS ======
  console.log('📅 Creando eventos...');

  // 3 pendientes para HOY
  await prisma.evento.create({
    data: {
      animalId: receptora3.id,
      tipo: TipoEvento.DIAGNOSTICO_GESTACION,
      fechaProgramada: new Date(),
      completado: false,
      creadoPorId: veterinario.id,
      observaciones: 'Diagnóstico por ultrasonido a 30 días post-transferencia.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: donadora2.id,
      tipo: TipoEvento.SINCRONIZACION,
      fechaProgramada: new Date(),
      completado: false,
      creadoPorId: veterinario.id,
      observaciones: 'Última inyección del protocolo de superovulación.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: receptora1.id,
      tipo: TipoEvento.VACUNACION,
      fechaProgramada: new Date(),
      completado: false,
      creadoPorId: admin.id,
      observaciones: 'Vacuna IBR/BVD de refuerzo.',
    },
  });

  // 4 pasados completados
  await prisma.evento.create({
    data: {
      animalId: receptora3.id,
      tipo: TipoEvento.TRANSFERENCIA_EMBRION,
      fechaProgramada: diasDesdeHoy(-30),
      fechaRealizada: diasDesdeHoy(-30),
      completado: true,
      creadoPorId: veterinario.id,
      resultado: 'Transferencia exitosa, sin complicaciones.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: receptora2.id,
      tipo: TipoEvento.DIAGNOSTICO_GESTACION,
      fechaProgramada: diasDesdeHoy(-90),
      fechaRealizada: diasDesdeHoy(-90),
      completado: true,
      creadoPorId: veterinario.id,
      resultado: 'POSITIVO. Gestación de 30 días confirmada por ultrasonido.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: receptora4.id,
      tipo: TipoEvento.PARTO,
      fechaProgramada: diasDesdeHoy(-25),
      fechaRealizada: diasDesdeHoy(-22),
      completado: true,
      creadoPorId: veterinario.id,
      resultado: 'Parto natural sin asistencia. Cría hembra de 38 kg, sana.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: cria1.id,
      tipo: TipoEvento.PESAJE,
      fechaProgramada: diasDesdeHoy(-7),
      fechaRealizada: diasDesdeHoy(-7),
      completado: true,
      creadoPorId: empleado.id,
      resultado: 'Peso registrado: 195 kg.',
    },
  });

  // 3 futuros
  await prisma.evento.create({
    data: {
      animalId: receptora5.id,
      tipo: TipoEvento.REVISION_GENERAL,
      fechaProgramada: diasDesdeHoy(15),
      completado: false,
      creadoPorId: veterinario.id,
      observaciones: 'Revisión pre-parto.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: receptora8.id,
      tipo: TipoEvento.PARTO,
      fechaProgramada: diasDesdeHoy(7),
      completado: false,
      creadoPorId: veterinario.id,
      observaciones: 'Parto esperado. Vigilancia 24/7.',
    },
  });

  await prisma.evento.create({
    data: {
      animalId: receptora1.id,
      tipo: TipoEvento.DIAGNOSTICO_GESTACION,
      fechaProgramada: diasDesdeHoy(45),
      completado: false,
      creadoPorId: veterinario.id,
      observaciones: 'Reconfirmación de preñez a 60 días.',
    },
  });

  // ====== TRATAMIENTOS ======
  console.log('💊 Creando tratamientos...');
  await prisma.tratamiento.createMany({
    data: [
      {
        animalId: donadora1.id,
        medicamento: 'FSH (Folltropin-V)',
        dosis: '20 mg total / 8 dosis',
        via: 'Intramuscular',
        motivo: 'Protocolo de superovulación previo a colecta de embriones.',
        fechaAplicacion: diasDesdeHoy(-65),
        costo: 3200,
        aplicadoPorId: veterinario.id,
      },
      {
        animalId: receptora2.id,
        medicamento: 'Ivermectina 1%',
        dosis: '1 ml / 50 kg PV',
        via: 'Subcutánea',
        motivo: 'Desparasitación rutinaria de inicio de temporada.',
        fechaAplicacion: diasDesdeHoy(-45),
        costo: 180,
        aplicadoPorId: veterinario.id,
      },
      {
        animalId: receptora4.id,
        medicamento: 'Oxitetraciclina LA',
        dosis: '15 ml',
        via: 'Intramuscular',
        motivo: 'Tratamiento metritis post-parto.',
        fechaAplicacion: diasDesdeHoy(-15),
        costo: 250,
        aplicadoPorId: veterinario.id,
      },
      {
        animalId: cria2.id,
        medicamento: 'Vacuna Triple Bovina (IBR/BVD/PI3)',
        dosis: '5 ml',
        via: 'Subcutánea',
        motivo: 'Protocolo sanitario de destete.',
        fechaAplicacion: diasDesdeHoy(-20),
        costo: 220,
        aplicadoPorId: veterinario.id,
      },
      {
        animalId: sementalBrahman.id,
        medicamento: 'Complejo vitamínico ADE',
        dosis: '20 ml',
        via: 'Intramuscular',
        motivo: 'Suplementación reproductiva de semental.',
        fechaAplicacion: diasDesdeHoy(-10),
        costo: 180,
        aplicadoPorId: veterinario.id,
      },
    ],
  });

  // ====== PESAJES ======
  console.log('⚖️ Creando pesajes...');
  await prisma.pesaje.createMany({
    data: [
      { animalId: cria1.id, peso: 38, condicionCorporal: 3.0, fecha: diasDesdeHoy(-180) },
      { animalId: cria1.id, peso: 95, condicionCorporal: 3.5, fecha: diasDesdeHoy(-90) },
      { animalId: cria1.id, peso: 195, condicionCorporal: 3.5, fecha: diasDesdeHoy(-7) },
      { animalId: cria2.id, peso: 36, condicionCorporal: 3.0, fecha: diasDesdeHoy(-120) },
      { animalId: cria2.id, peso: 145, condicionCorporal: 3.5, fecha: diasDesdeHoy(-15) },
      { animalId: novilla1.id, peso: 320, condicionCorporal: 3.5, fecha: diasDesdeHoy(-60) },
      { animalId: novilla1.id, peso: 380, condicionCorporal: 4.0, fecha: diasDesdeHoy(-5) },
      { animalId: sementalBrahman.id, peso: 1050, condicionCorporal: 4.5, fecha: diasDesdeHoy(-30) },
    ],
  });

  // ====== CONFIGURACIÓN DEL RANCHO ======
  console.log('⚙️ Configuración del rancho...');
  await prisma.configuracionRancho.create({
    data: {
      nombre: 'Rancho La Esperanza',
      descripcion: 'Productores de ganado de alta genética mediante transferencia embrionaria. Razas Brahman, Brangus, Angus, Wagyu y más.',
      historia: 'Fundado en 1985 por la familia Ramírez, el Rancho La Esperanza ha evolucionado de operación tradicional a uno de los principales centros de mejoramiento genético en el sureste mexicano. En 2010 incorporamos el programa de transferencia embrionaria que hoy define nuestra identidad.',
      mision: 'Producir y proveer ganado bovino de alta genética que eleve la productividad y rentabilidad de los ganaderos mexicanos.',
      direccion: 'Carretera Mérida-Tizimín km 42, Yucatán, México',
      telefono: '+52 999 100 0000',
      email: 'contacto@ranchoesperanza.mx',
      whatsapp: '+521234567890',
      facebook: 'ranchoesperanzamx',
      instagram: '@ranchoesperanzamx',
    },
  });

  console.log('✅ Seed completado exitosamente.');
  console.log('');
  console.log('🔑 Credenciales de acceso:');
  console.log('   ADMIN:        admin@rancho.com / admin123');
  console.log('   EMPLEADO:     empleado@rancho.com / empleado123');
  console.log('   VETERINARIO:  veterinario@rancho.com / vet123');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
