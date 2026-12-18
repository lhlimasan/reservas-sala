// Regras de reserva de salas (SPEC-001).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];
const DURACAO_MAXIMA_MS = 4 * 60 * 60 * 1000;

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function criarReserva(reservas, pedido, agora = new Date()) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };

  if (inicio < agora) {
    return {
      status: 400,
      erro: `A reserva não pode começar no passado (agora: ${agora.toISOString()}). Informe um horário de início igual ou posterior à hora atual.`,
    };
  }
  if (pedido.sala !== 'auditorio' && fim - inicio > DURACAO_MAXIMA_MS) {
    return { status: 400, erro: 'A reserva excede o limite máximo de 4 horas para esta sala' };
  }
  const conflito = reservas.some(
    (r) => r.sala === pedido.sala && inicio < new Date(r.fim) && fim > new Date(r.inicio),
  );
  if (conflito) {
    return {
      status: 409,
      erro: `Conflito de horário na sala ${pedido.sala}. Escolha outro horário ou outra sala.`,
    };
  }

  const reserva = {
    id: reservas.length + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
  };
  return { status: 201, reserva };
}

/**
 * Lista reservas, opcionalmente filtradas por sala (CA-4).
 * @param {Array} reservas  reservas existentes
 * @param {object} filtro   { sala? }
 */
export function listarReservas(reservas, { sala } = {}) {
  if (!sala) return { status: 200, reservas: [...reservas] };
  if (!salaExiste(sala)) return { status: 404, erro: `Sala não encontrada: ${sala}` };
  return { status: 200, reservas: reservas.filter((r) => r.sala === sala) };
}

/**
 * Cancela uma reserva existente (SPEC-002).
 * @param {Array} reservas     lista mutável de reservas ativas
 * @param {number} id          id da reserva
 * @param {string} responsavel quem está solicitando o cancelamento
 * @param {Date} agora         momento atual
 */
export function cancelarReserva(reservas, id, responsavel, agora = new Date()) {
  const indice = reservas.findIndex((r) => r.id === Number(id));
  if (indice === -1) {
    return { status: 404, erro: `Reserva ${id} não encontrada. Verifique o id em GET /reservas.` };
  }
  const reserva = reservas[indice];
  if (reserva.responsavel !== responsavel && responsavel !== 'secretaria') {
    return { status: 403, erro: 'Apenas o responsável original ou a secretaria podem cancelar esta reserva.' };
  }
  if (new Date(reserva.inicio) <= agora) {
    return { status: 400, erro: 'Não é possível cancelar uma reserva que já iniciou ou passou.' };
  }
  reservas.splice(indice, 1);
  return { status: 200, cancelada: true, id: reserva.id };
}
