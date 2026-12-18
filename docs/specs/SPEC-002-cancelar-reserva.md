# SPEC-002 · Cancelar reserva de sala

- **Situação:** aprovada
- **Dono:** Luis Henrique

## Problema
Professores e coordenadores precisam cancelar reservas quando uma aula ou reunião é desmarcada. Hoje não existe endpoint nem regra para cancelar, deixando a sala bloqueada para outros usuários.

## Quem usa
Professores (cerca de 40) e secretaria acadêmica, diariamente.

## Critérios de aceite
- **CA-1** · Dado uma reserva existente e ativa, quando o próprio responsável (`responsavel`) solicita o cancelamento por `DELETE /reservas/:id` (informando `responsavel`), então a reserva recebe status `200` com `{ cancelada: true, id }`, sai da lista de reservas ativas e o horário volta a ficar livre para nova reserva.
- **CA-2** · Dado um `id` de reserva que não existe, quando alguém tenta cancelar, então recebe status `404` com mensagem clara dizendo que a reserva não foi encontrada.
- **CA-3** · Dado uma reserva existente, quando outra pessoa (diferente do `responsavel` original) tenta cancelar, então recebe status `403` com mensagem clara dizendo que apenas o responsável pode cancelar.
- **CA-4** · Dado uma reserva que já começou ou já terminou (`inicio <= agora`), quando tentam cancelar, então recebe status `400` informando que não é possível cancelar reserva que já iniciou ou passou.
- **CA-5** · Dado uma reserva existente e ativa de qualquer professor, quando `responsavel === 'secretaria'` solicita o cancelamento, então a reserva é cancelada com status `200`.

## Fora de escopo
- Cancelamento em lote ou de reservas recorrentes.
- Notificação por e-mail ao cancelar.
- Perfil de secretaria/admin cancelando reserva de terceiros (fica para uma SPEC futura).

## Riscos e perguntas
- **Decisão:** A reserva cancelada é removida da lista ativa (ou marcada como cancelada e filtrada nas consultas), liberando o horário imediatamente.
- **Decisão:** Sem autenticação complexa nesta etapa; o `responsavel` é enviado no corpo ou query da requisição.

---
Conferência antes de aprovar:
- [x] Todo critério vira um teste automático sem interpretação
- [x] Há pelo menos um caso de erro e um caso de borda
- [x] "Fora de escopo" tem pelo menos um item
- [x] Nenhuma pergunta aberta bloqueia o primeiro critério
