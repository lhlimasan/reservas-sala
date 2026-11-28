# Diário de bordo do grupo

Uma entrada por aula. Vale 20% da nota e é avaliado pela **honestidade**, não pela ausência de erro.
Quem não registra o erro, repete o erro.

- **Grupo:** Luis Henrique Lima Santos
- **Tema do projeto:** reserva-salas
- **Ferramenta(s):** Gemini CLI

---

## Entrada 1 · Aula 1 · 28/11/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. Propor o plano de testes para reservas no passado é recusada;
2. Escrever o teste e mostrar a falha;
3. Chamar o revisor

**3 acertos do agente:**
- Seguiu o fluxo SPEC + TDD e respeitou o escopo;
- Manteve a organização da arquitetura;
- Usou o revisor.md

**Erros do agente (pelo menos 1, com evidência):**
- Usou && no powershell pra fazer o commit e falhou.
Evidencia: O token '&&' não é um separador de instruções válido nesta versão.
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : InvalidEndOfLine

**O que nós decidimos (e o agente não podia decidir):**
- O plano de testes;

**Custo e tempo:** 21 minutos

**O que faríamos diferente:**
- Poderiamos ja pensar no CA 2;
