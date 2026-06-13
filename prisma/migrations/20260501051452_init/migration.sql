-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ADMIN', 'EMPLEADO', 'VETERINARIO');

-- CreateEnum
CREATE TYPE "Sexo" AS ENUM ('MACHO', 'HEMBRA');

-- CreateEnum
CREATE TYPE "CategoriaAnimal" AS ENUM ('DONADORA', 'RECEPTORA', 'SEMENTAL', 'CRIA', 'NOVILLA', 'ENGORDA');

-- CreateEnum
CREATE TYPE "EstatusReproductivo" AS ENUM ('VACIA', 'EN_SINCRONIZACION', 'TRANSFERIDA', 'PRENADA_CONFIRMADA', 'GESTACION_TEMPRANA', 'GESTACION_MEDIA', 'GESTACION_TARDIA', 'PROXIMA_PARTO', 'LACTANDO', 'DESCANSO', 'DESCARTADA');

-- CreateEnum
CREATE TYPE "EstatusVenta" AS ENUM ('NO_DISPONIBLE', 'DISPONIBLE', 'RESERVADO', 'VENDIDO');

-- CreateEnum
CREATE TYPE "TipoEvento" AS ENUM ('SINCRONIZACION', 'TRANSFERENCIA_EMBRION', 'DIAGNOSTICO_GESTACION', 'VACUNACION', 'DESPARASITACION', 'PARTO', 'ABORTO', 'PESAJE', 'CONDICION_CORPORAL', 'TRATAMIENTO', 'REVISION_GENERAL');

-- CreateEnum
CREATE TYPE "CalidadGenetica" AS ENUM ('ELITE', 'ALTA', 'MEDIA', 'COMERCIAL');

-- CreateEnum
CREATE TYPE "EstatusEmbrion" AS ENUM ('DISPONIBLE', 'USADO', 'DESCARTADO');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'EMPLEADO',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "telefono" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Raza" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "origen" TEXT,
    "descripcion" TEXT,
    "caracteristicas" TEXT,
    "fotoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Raza_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LineaGenetica" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "origen" TEXT,
    "certificacion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LineaGenetica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL,
    "arete" TEXT NOT NULL,
    "nombre" TEXT,
    "sexo" "Sexo" NOT NULL,
    "categoria" "CategoriaAnimal" NOT NULL,
    "fechaNacimiento" TIMESTAMP(3),
    "fechaIngreso" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "razaId" TEXT NOT NULL,
    "porcentajeRaza" DOUBLE PRECISION DEFAULT 100,
    "lineaGeneticaId" TEXT,
    "calidadGenetica" "CalidadGenetica" NOT NULL DEFAULT 'MEDIA',
    "registroGenealogico" TEXT,
    "pedigreeUrl" TEXT,
    "padreId" TEXT,
    "madreId" TEXT,
    "estatusReproductivo" "EstatusReproductivo" NOT NULL DEFAULT 'VACIA',
    "estatusVenta" "EstatusVenta" NOT NULL DEFAULT 'NO_DISPONIBLE',
    "precioVenta" DECIMAL(10,2),
    "ubicacion" TEXT,
    "pesoActual" DOUBLE PRECISION,
    "condicionCorporal" DOUBLE PRECISION,
    "fotoPrincipal" TEXT,
    "fotos" TEXT[],
    "videoUrl" TEXT,
    "observaciones" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Embrion" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "donadoraId" TEXT NOT NULL,
    "toroId" TEXT,
    "toroExterno" TEXT,
    "fechaProduccion" TIMESTAMP(3) NOT NULL,
    "calidad" TEXT,
    "ubicacionTermo" TEXT,
    "costo" DECIMAL(10,2),
    "estatus" "EstatusEmbrion" NOT NULL DEFAULT 'DISPONIBLE',
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Embrion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evento" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "tipo" "TipoEvento" NOT NULL,
    "fechaProgramada" TIMESTAMP(3) NOT NULL,
    "fechaRealizada" TIMESTAMP(3),
    "completado" BOOLEAN NOT NULL DEFAULT false,
    "embrionId" TEXT,
    "receptoraId" TEXT,
    "resultado" TEXT,
    "observaciones" TEXT,
    "creadoPorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tratamiento" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "medicamento" TEXT NOT NULL,
    "dosis" TEXT NOT NULL,
    "via" TEXT,
    "motivo" TEXT NOT NULL,
    "fechaAplicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "costo" DECIMAL(10,2),
    "aplicadoPorId" TEXT,
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tratamiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pesaje" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "peso" DOUBLE PRECISION NOT NULL,
    "condicionCorporal" DOUBLE PRECISION,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observaciones" TEXT,

    CONSTRAINT "Pesaje_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConfiguracionRancho" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "historia" TEXT,
    "mision" TEXT,
    "direccion" TEXT,
    "telefono" TEXT,
    "email" TEXT,
    "whatsapp" TEXT,
    "facebook" TEXT,
    "instagram" TEXT,
    "logoUrl" TEXT,
    "heroImageUrl" TEXT,

    CONSTRAINT "ConfiguracionRancho_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Raza_nombre_key" ON "Raza"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Animal_arete_key" ON "Animal"("arete");

-- CreateIndex
CREATE INDEX "Animal_estatusReproductivo_idx" ON "Animal"("estatusReproductivo");

-- CreateIndex
CREATE INDEX "Animal_estatusVenta_idx" ON "Animal"("estatusVenta");

-- CreateIndex
CREATE INDEX "Animal_categoria_idx" ON "Animal"("categoria");

-- CreateIndex
CREATE INDEX "Animal_razaId_idx" ON "Animal"("razaId");

-- CreateIndex
CREATE UNIQUE INDEX "Embrion_codigo_key" ON "Embrion"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Evento_embrionId_key" ON "Evento"("embrionId");

-- CreateIndex
CREATE INDEX "Evento_fechaProgramada_idx" ON "Evento"("fechaProgramada");

-- CreateIndex
CREATE INDEX "Evento_completado_idx" ON "Evento"("completado");

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_razaId_fkey" FOREIGN KEY ("razaId") REFERENCES "Raza"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_lineaGeneticaId_fkey" FOREIGN KEY ("lineaGeneticaId") REFERENCES "LineaGenetica"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_padreId_fkey" FOREIGN KEY ("padreId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_madreId_fkey" FOREIGN KEY ("madreId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Embrion" ADD CONSTRAINT "Embrion_donadoraId_fkey" FOREIGN KEY ("donadoraId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Embrion" ADD CONSTRAINT "Embrion_toroId_fkey" FOREIGN KEY ("toroId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_embrionId_fkey" FOREIGN KEY ("embrionId") REFERENCES "Embrion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_receptoraId_fkey" FOREIGN KEY ("receptoraId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tratamiento" ADD CONSTRAINT "Tratamiento_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tratamiento" ADD CONSTRAINT "Tratamiento_aplicadoPorId_fkey" FOREIGN KEY ("aplicadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pesaje" ADD CONSTRAINT "Pesaje_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
