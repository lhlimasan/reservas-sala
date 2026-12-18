# SPEC-004 · Reserva semanal recorrente

- **Situação:** rascunho
- **Dono:** Luis Henrique

## Problema
Professores ministram a mesma disciplina toda semana no mesmo horário e precisam reservar a sala para o semestre inteiro sem criar dezenas de pedidos manuais.

## Quem usa
Professores e coordenação acadêmica, no início de cada semestre.

## Critérios de aceite
- **CA-1** · Dado uma sala livre em todas as semanas do período, quando solicito reserva semanal de `dataInicio` até `dataFim`, então todas as ocorrências são criadas com status `201`.
- **CA-2** · Dado que uma única semana do período já tem conflito de horário, quando solicito reserva semanal, então nenhuma ocorrência é criada e recebo `409` informando a data do conflito.

## Casos de borda mapeados
1. Reserva recorrente caindo em feriado nacional ou recesso acadêmico.
2. Horário de verão / mudança de fuso ao longo do semestre.
3. Uma das ocorrências exceder o limite de 4 horas (CA-5).
4. Data final da recorrência menor que a data inicial.
5. Cancelamento de apenas uma ocorrência vs. cancelamento da série inteira.

## Fora de escopo
- Exceções individuais (pular feriados automaticamente) nesta versão.
- Recorrência mensal ou quinzenal.

## Riscos e perguntas
- Como representar o vínculo entre ocorrências da mesma série?
