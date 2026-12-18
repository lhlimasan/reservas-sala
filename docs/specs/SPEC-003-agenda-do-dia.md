# SPEC-003 · Agenda do dia por sala

- **Situação:** aprovada
- **Dono:** Luis Henrique

## Problema
Professores e secretaria precisam consultar rapidamente todas as reservas de uma sala em um dia específico para saber quais horários estão livres.

## Quem usa
Professores e secretaria acadêmica, diariamente.

## Critérios de aceite
- **CA-1** · Dado reservas em dias diferentes para `lab-1`, quando consulto `GET /reservas?sala=lab-1&data=2026-12-01`, então recebo status `200` apenas com as reservas daquela sala naquele dia, ordenadas por horário de início.
- **CA-2** · Dado uma sala válida sem reservas naquele dia, quando consulto a agenda do dia, então recebo status `200` com lista vazia `[]`.
- **CA-3** · Dado um parâmetro `data` em formato inválido (não `YYYY-MM-DD`), quando consulto a agenda, então recebo status `400` informando o formato esperado.

## Fora de escopo
- Exportação em PDF ou iCal.
- Visão consolidada de todas as salas na mesma resposta.

## Riscos e perguntas
- **Decisão:** O filtro `data` considera o fuso `-03:00` (horário local da faculdade).
