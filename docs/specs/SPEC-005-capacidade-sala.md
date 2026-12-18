# SPEC-005 · Validar capacidade máxima da sala

- **Situação:** rascunho
- **Dono:** Luis Henrique

## Problema
Turmas grandes às vezes reservam laboratórios pequenos sem perceber que o número de alunos excede a capacidade física da sala.

## Quem usa
Professores e coordenação acadêmica.

## Critérios de aceite
- **CA-1** · Dado uma sala com capacidade `N`, quando solicito reserva informando `pessoas > N`, então recebo status `400` informando a capacidade máxima da sala.
- **CA-2** · Dado uma sala com capacidade `N`, quando solicito reserva informando `pessoas === N`, então a reserva é aceita normalmente (`201`).

## Fora de escopo
- Sugestão automática de outra sala maior.
- Lista nominal de participantes.

## Riscos e perguntas
- O campo `pessoas` é opcional ou obrigatório? (Decidir antes de implementar).
