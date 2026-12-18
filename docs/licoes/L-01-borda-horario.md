# L-01 · Regra de borda em horários

## O que aconteceu
Ao implementar comparações de horário (`inicio < agora` ou sobreposição de reservas), a diferença entre `<` e `<=` muda completamente o comportamento na borda.

## O esperado
Toda SPEC com datas ou limites deve explicitar o caso de borda e ter um teste dedicado para ele.

## Regra que virou
Adicionada no `AGENTS.md`: nunca assumir regra de borda sem conferir na SPEC ou perguntar antes.
