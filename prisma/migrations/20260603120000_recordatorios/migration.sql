-- CreateEnum
CREATE TYPE "CanalNotificacion" AS ENUM ('WHATSAPP', 'EMAIL', 'CONSOLA');

-- CreateEnum
CREATE TYPE "EstadoRecordatorio" AS ENUM ('ENVIADO', 'FALLIDO');

-- CreateTable
CREATE TABLE "Recordatorio" (
    "id" TEXT NOT NULL,
    "eventoId" TEXT NOT NULL,
    "hito" TEXT NOT NULL,
    "canal" "CanalNotificacion" NOT NULL,
    "estado" "EstadoRecordatorio" NOT NULL DEFAULT 'ENVIADO',
    "destino" TEXT,
    "mensaje" TEXT NOT NULL,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recordatorio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Recordatorio_createdAt_idx" ON "Recordatorio"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Recordatorio_eventoId_hito_canal_key" ON "Recordatorio"("eventoId", "hito", "canal");

-- AddForeignKey
ALTER TABLE "Recordatorio" ADD CONSTRAINT "Recordatorio_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "Evento"("id") ON DELETE CASCADE ON UPDATE CASCADE;
