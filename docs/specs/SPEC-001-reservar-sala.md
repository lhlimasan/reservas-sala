# SPEC-001 · Reservar sala

- **Situação:** aprovada · CA-1, CA-3, CA-4 e CA-5 prontos · CA-2 no Lab 3
- **Dono:** coordenação do curso

## Problema
Professores reservam salas por e-mail com a secretaria. Toda semana há duas turmas marcadas
na mesma sala e no mesmo horário, e a aula começa com 15 minutos de improviso.

## Quem usa
Professores (fazem a reserva) e secretaria (consulta a agenda). Cerca de 80 professores, 3 salas.

## Critérios de aceite
- **CA-1** · Dado uma sala livre, quando reservo das 14h às 16h, então a reserva é criada (201).
- **CA-2** · Dado uma reserva no lab-1 das 14h às 16h, quando outra pessoa pede o lab-1 das 15h às 17h,
  então recebe 409 com a mensagem do conflito. Horário encostado (16h às 18h) **não** é conflito.
  Outra sala no mesmo horário **não** é conflito.
- **CA-3** · Dado o horário atual, quando peço uma reserva que começa no passado, então recebo 400 com uma mensagem informando a hora atual e orientando a escolher um horário igual ou posterior.
- **CA-4** · Dado reservas em salas diferentes (ex.: `lab-1` e `auditorio`), quando consulto `GET /reservas?sala=lab-1`, então recebo 200 contendo apenas as reservas de `lab-1`. Sem o parâmetro `sala`, recebo todas as reservas. Se a sala existir e não tiver reservas, recebo 200 com `[]`. Se a sala não existir, recebo 404.
- **CA-5** · Dado uma sala que não seja o `auditorio` e um horário válido no futuro, quando peço uma reserva com duração superior a 4 horas (ex.: 4h00min01s), então recebo 400 com mensagem informando o limite máximo de 4 horas. Uma reserva de exatamente 4 horas **é aceita** (201). O `auditorio` não tem limite de 4 horas. Reservas encostadas são avaliadas de forma independente. Se a reserva começar no passado e durar mais de 4 horas, o erro do CA-3 é devolvido primeiro.

## Fora de escopo
Cancelamento (SPEC-002), reserva recorrente, aprovação, notificação por e-mail, login.

## Riscos e perguntas
- Fuso horário: todas as datas em ISO 8601 com fuso (ex.: `-03:00`).
- Reserva que começa agora, neste minuto, é passado? (Decidido: só é passado se `inicio < agora`.)
