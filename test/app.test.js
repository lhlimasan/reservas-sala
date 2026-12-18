// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});

test('CA-4: GET /reservas?sala=lab-2 devolve 200 com lista vazia quando sala não tem reservas', async () => {
  const resp = await fetch(`${base}/reservas?sala=lab-2`);
  assert.equal(resp.status, 200);
  const lista = await resp.json();
  assert.deepEqual(lista, []);
});

test('CA-4: GET /reservas?sala=lab-1 devolve só as reservas daquela sala', async () => {
  const r1 = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'lab-1', inicio: '2026-12-02T14:00:00-03:00', fim: '2026-12-02T16:00:00-03:00', responsavel: 'prof.ana' }),
  });
  assert.equal(r1.status, 201);
  const r2 = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'lab-2', inicio: '2026-12-02T14:00:00-03:00', fim: '2026-12-02T16:00:00-03:00', responsavel: 'prof.carla' }),
  });
  assert.equal(r2.status, 201);
  const resp = await fetch(`${base}/reservas?sala=lab-1`);
  assert.equal(resp.status, 200);
  const lista = await resp.json();
  assert.ok(lista.length >= 1);
  assert.ok(lista.every((r) => r.sala === 'lab-1'));
});

test('CA-4: GET /reservas?sala=inexistente devolve 404', async () => {
  const resp = await fetch(`${base}/reservas?sala=sala-que-nao-existe`);
  assert.equal(resp.status, 404);
  const corpo = await resp.json();
  assert.match(corpo.erro, /sala-que-nao-existe/);
});


test('CA-2: POST /reservas com conflito de horário devolve 409', async () => {
  const primeira = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      sala: 'lab-1',
      inicio: '2026-12-03T14:00:00-03:00',
      fim: '2026-12-03T16:00:00-03:00',
      responsavel: 'prof.ana',
    }),
  });
  assert.equal(primeira.status, 201);

  const conflito = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      sala: 'lab-1',
      inicio: '2026-12-03T15:00:00-03:00',
      fim: '2026-12-03T17:00:00-03:00',
      responsavel: 'prof.bruno',
    }),
  });
  assert.equal(conflito.status, 409);
  const corpo = await conflito.json();
  assert.match(corpo.erro, /conflito/i);
});
