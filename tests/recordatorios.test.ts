import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularRecordatorios,
  construirMensaje,
  hitosDeTipo,
  type EventoParaRecordatorio,
} from '../src/lib/recordatorios';

const HOY = new Date(2026, 5, 3); // 3 de junio de 2026

function evento(tipo: string, fechaProgramada: Date, extra: Partial<EventoParaRecordatorio> = {}): EventoParaRecordatorio {
  return {
    id: `ev-${tipo}-${fechaProgramada.toISOString()}`,
    tipo,
    fechaProgramada,
    completado: false,
    animal: { arete: 'MX-001', nombre: 'Lupita' },
    ...extra,
  };
}

function enDias(dias: number): Date {
  const d = new Date(HOY);
  d.setDate(d.getDate() + dias);
  return d;
}

test('PARTO avisa 7 días antes', () => {
  const r = calcularRecordatorios([evento('PARTO', enDias(7))], HOY);
  assert.equal(r.length, 1);
  assert.equal(r[0].hito, '7d');
});

test('PARTO no avisa a 5 días (no es hito)', () => {
  const r = calcularRecordatorios([evento('PARTO', enDias(5))], HOY);
  assert.equal(r.length, 0);
});

test('VACUNACION avisa 3 días antes y el mismo día', () => {
  assert.equal(calcularRecordatorios([evento('VACUNACION', enDias(3))], HOY)[0]?.hito, '3d');
  assert.equal(calcularRecordatorios([evento('VACUNACION', enDias(0))], HOY)[0]?.hito, '0d');
});

test('tipo sin regla propia usa hitos default (1d, 0d)', () => {
  assert.deepEqual(hitosDeTipo('REVISION_GENERAL'), ['1d', '0d']);
  assert.equal(calcularRecordatorios([evento('REVISION_GENERAL', enDias(1))], HOY)[0]?.hito, '1d');
  assert.equal(calcularRecordatorios([evento('REVISION_GENERAL', enDias(2))], HOY).length, 0);
});

test('evento vencido genera hito "atrasado"', () => {
  const r = calcularRecordatorios([evento('VACUNACION', enDias(-2))], HOY);
  assert.equal(r.length, 1);
  assert.equal(r[0].hito, 'atrasado');
});

test('evento completado no genera recordatorio', () => {
  const r = calcularRecordatorios([evento('PARTO', enDias(7), { completado: true })], HOY);
  assert.equal(r.length, 0);
});

test('a lo más un hito por evento por día', () => {
  const eventos = [
    evento('PARTO', enDias(7)),
    evento('PARTO', enDias(1)),
    evento('PARTO', enDias(0)),
    evento('PARTO', enDias(4)), // sin hito hoy
  ];
  const r = calcularRecordatorios(eventos, HOY);
  assert.equal(r.length, 3);
});

test('el mensaje incluye tipo en español, animal y plazo', () => {
  const e = evento('DIAGNOSTICO_GESTACION', enDias(0), { observaciones: 'Llevar ecógrafo' });
  const msg = construirMensaje(e, '0d');
  assert.match(msg, /Diagnóstico de gestación/);
  assert.match(msg, /Lupita \(MX-001\)/);
  assert.match(msg, /es HOY/);
  assert.match(msg, /Llevar ecógrafo/);
});

test('animal sin nombre usa solo el arete', () => {
  const e = evento('PESAJE', enDias(0), { animal: { arete: 'MX-099' } });
  assert.match(construirMensaje(e, '0d'), /Animal: MX-099/);
});
