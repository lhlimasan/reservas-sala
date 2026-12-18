// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva, listarReservas, cancelarReserva } from '../src/reservas.js';

const AGORA = new Date('2026-12-01T08:00:00-03:00');
const pedido = (extra = {}) => ({
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
  ...extra,
});

test('CA-1: sala livre é reservada', () => {
  const r = criarReserva([], pedido(), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.responsavel, 'prof.ana');
});

test('campo obrigatório ausente devolve 400 dizendo qual falta', () => {
  const r = criarReserva([], pedido({ responsavel: '' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /responsavel/);
});

test('sala inexistente devolve 404', () => {
  const r = criarReserva([], pedido({ sala: 'sala-que-nao-existe' }), AGORA);
  assert.equal(r.status, 404);
});

test('fim antes do início devolve 400', () => {
  const r = criarReserva([], pedido({ fim: '2026-12-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

test('CA-3: reserva que começa no passado devolve 400', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/i);
});

test('CA-3: reserva que começa exatamente agora é aceita', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T08:00:00-03:00', fim: '2026-12-01T10:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

test('CA-3: mensagem de erro no passado informa a hora atual e o que fazer', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.ok(
    r.erro.includes(AGORA.toISOString()),
    `Esperava a hora atual (${AGORA.toISOString()}) em: ${r.erro}`,
  );
  assert.match(r.erro, /escolha|informe/i);
  assert.match(r.erro, /igual ou posterior/i);
});

test('CA-4: filtrar por sala devolve apenas as reservas daquela sala', () => {
  const reservas = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00.000Z', fim: '2026-12-01T16:00:00.000Z', responsavel: 'prof.ana' },
    { id: 2, sala: 'auditorio', inicio: '2026-12-01T14:00:00.000Z', fim: '2026-12-01T16:00:00.000Z', responsavel: 'prof.bruno' },
  ];
  const r = listarReservas(reservas, { sala: 'lab-1' });
  assert.equal(r.status, 200);
  assert.equal(r.reservas.length, 1);
  assert.equal(r.reservas[0].sala, 'lab-1');
});

test('CA-4: sem filtro de sala devolve todas as reservas', () => {
  const reservas = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00.000Z', fim: '2026-12-01T16:00:00.000Z', responsavel: 'prof.ana' },
    { id: 2, sala: 'auditorio', inicio: '2026-12-01T14:00:00.000Z', fim: '2026-12-01T16:00:00.000Z', responsavel: 'prof.bruno' },
  ];
  const r = listarReservas(reservas);
  assert.equal(r.status, 200);
  assert.equal(r.reservas.length, 2);
});

test('CA-4: sala existente sem reservas devolve lista vazia', () => {
  const r = listarReservas([], { sala: 'lab-2' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.reservas, []);
});

test('CA-4: filtrar por sala inexistente devolve 404', () => {
  const r = listarReservas([], { sala: 'sala-que-nao-existe' });
  assert.equal(r.status, 404);
  assert.match(r.erro, /sala-que-nao-existe/);
});

test('CA-5: reserva com mais de 4 horas devolve 400 informando o limite máximo', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:01-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.match(r.erro, /limite máximo/i);
  assert.match(r.erro, /4 horas/i);
});

test('CA-5: reserva de exatamente 4 horas é aceita', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

test('CA-5: auditório pode ser reservado por mais de 4 horas', () => {
  const r = criarReserva(
    [],
    pedido({ sala: 'auditorio', inicio: '2026-12-01T13:00:00-03:00', fim: '2026-12-01T19:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

test('CA-5: reserva no passado com mais de 4 horas devolve erro do CA-3 primeiro', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T13:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/i);
});

test('CA-5: reserva atravessando a meia-noite respeita exatamente 4 horas', () => {
  const ok = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T22:00:00-03:00', fim: '2026-12-02T02:00:00-03:00' }),
    AGORA,
  );
  assert.equal(ok.status, 201);

  const excede = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T22:00:00-03:00', fim: '2026-12-02T02:01:00-03:00' }),
    AGORA,
  );
  assert.equal(excede.status, 400);
});

test('CA-5: reservas encostadas de até 4 horas são avaliadas de forma independente', () => {
  const existentes = [
    {
      id: 1,
      sala: 'lab-1',
      inicio: '2026-12-01T13:00:00.000Z',
      fim: '2026-12-01T17:00:00.000Z',
      responsavel: 'prof.ana',
    },
  ];
  const r = criarReserva(
    existentes,
    pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

// Lab 3: testes do CA-2 (conflito de horário)
test('CA-2: horário sobreposto na mesma sala devolve 409', () => {
  const existentes = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = criarReserva(
    existentes,
    pedido({ inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T17:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 409);
});

test('CA-2: reserva por dentro de outra existente devolve 409', () => {
  const existentes = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = criarReserva(
    existentes,
    pedido({ inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T16:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 409);
});

test('CA-2: horário encostado (16h-18h após 14h-16h) NÃO é conflito', () => {
  const existentes = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = criarReserva(
    existentes,
    pedido({ inicio: '2026-12-01T16:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});

test('CA-2: mesmo horário em outra sala NÃO é conflito', () => {
  const existentes = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = criarReserva(
    existentes,
    pedido({ sala: 'lab-2', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
});


// Lab 4: testes da SPEC-002 (cancelar reserva)
test('SPEC-002 CA-1: responsável cancela reserva ativa e libera o horário', () => {
  const lista = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = cancelarReserva(lista, 1, 'prof.ana', AGORA);
  assert.equal(r.status, 200);
  assert.equal(r.cancelada, true);
  assert.equal(lista.length, 0);
});

test('SPEC-002 CA-2: cancelar id inexistente devolve 404', () => {
  const r = cancelarReserva([], 999, 'prof.ana', AGORA);
  assert.equal(r.status, 404);
});

test('SPEC-002 CA-3: outra pessoa tentando cancelar devolve 403', () => {
  const lista = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = cancelarReserva(lista, 1, 'prof.bruno', AGORA);
  assert.equal(r.status, 403);
  assert.equal(lista.length, 1);
});

test('SPEC-002 CA-4: cancelar reserva já iniciada ou passada devolve 400', () => {
  const lista = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T08:00:00-03:00', fim: '2026-12-01T10:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = cancelarReserva(lista, 1, 'prof.ana', AGORA);
  assert.equal(r.status, 400);
  assert.equal(lista.length, 1);
});


test('SPEC-002 CA-5: secretaria pode cancelar reserva de qualquer professor', () => {
  const lista = [
    { id: 1, sala: 'lab-1', inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T16:00:00-03:00', responsavel: 'prof.ana' },
  ];
  const r = cancelarReserva(lista, 1, 'secretaria', AGORA);
  assert.equal(r.status, 200);
  assert.equal(r.cancelada, true);
  assert.equal(lista.length, 0);
});
