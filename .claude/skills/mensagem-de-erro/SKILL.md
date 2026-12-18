---
name: mensagem-de-erro
description: Como escrever mensagens de erro claras neste projeto (dizendo o que aconteceu e o que fazer). Use sempre que criar ou alterar retornos de erro em src/.
---
# Mensagem de erro no padrão do projeto

## Regras
- Toda mensagem de erro devolvida pela API (`{ status, erro }`) deve ter duas partes:
  1. **O que aconteceu:** explique objetivamente o motivo da recusa (ex.: "Reserva no passado", "Sala não encontrada").
  2. **O que fazer:** oriente quem chamou sobre como corrigir (ex.: "informe um horário futuro", "consulte GET /salas").
- Nunca devolva mensagens genéricas como `"Erro"` ou `"Requisição inválida"`.
- Nunca exponha stack trace, caminho de arquivo ou detalhe interno.

## Exemplo
```js
return {
  status: 400,
  erro: `Reserva no passado (agora: ${agora.toISOString()}). Informe um horário de início futuro.`,
};
```
