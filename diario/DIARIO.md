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
- Se o plano de testes é executado ou não;

**Custo e tempo:** 21 minutos

**O que faríamos diferente:**
- Poderiamos ja pensar no CA 2;

---

## Entrada 2 · Desafio Aula 1 (Mensagem que ajuda) · 28/11/2026

**O que pedimos ao agente:**
1. `Melhore a mensagem do CA-3: diga a hora atual. Teste antes.`
2. `pode, mas tenha isso em mente: Regra dos desafios: SPEC ou critério primeiro, teste vermelho antes do código, entrada no diário.`

**3 acertos do agente:**
- Consultou `docs/desafios.md` e identificou que a mensagem também devia orientar o que fazer (não só informar a hora atual);
- Seguiu a ordem SPEC primeiro → teste vermelho → implementação mínima sem alterar nem afrouxar testes existentes;
- Usou `agora.toISOString()` para manter a mensagem e o teste determinísticos em qualquer fuso/locale.

**Erros do agente (pelo menos 1, com evidência):**
- Na primeira proposta de plano do desafio, o agente esqueceu de incluir a atualização do critério na `SPEC-001` e a entrada no diário de bordo; só ajustou após o lembrete da regra dos desafios.

**O que nós decidimos (e o agente não podia decidir):**
- Exigir o fluxo completo dos desafios (SPEC → teste vermelho → código → diário) e aprovar o uso de ISO 8601 (`agora.toISOString()`) na mensagem.

**Custo e tempo:** ~2 minutos

**O que faríamos diferente:**
- Checar `docs/desafios.md` já no primeiro pedido para incluir todos os requisitos do desafio no plano inicial.

---

## Entrada 3 · Desafio Aula 1 (Filtrar por sala) · 28/11/2026

**O que pedimos ao agente:**
1. `Proponha o critério e o teste para filtrar por sala.`
2. `execute os dois`

**3 acertos do agente:**
- Levantou as ambiguidades antes de codar (status `404` vs `200 []` para sala inexistente e local do critério na SPEC);
- Manteve a regra de filtragem em função pura (`listarReservas` em `src/reservas.js`), deixando `src/app.js` apenas repassando `url.searchParams.get('sala')`;
- Seguiu a regra dos desafios na ordem correta: `CA-4` na `SPEC-001` → testes unitários e HTTP vermelhos → implementação mínima → `npm test` verde.

**Erros do agente (pelo menos 1, com evidência):**
- Ao importar `listarReservas` no `test/reservas.test.js` antes de criá-la, a falha inicial desse arquivo foi erro de módulo (`SyntaxError: The requested module '../src/reservas.js' does not provide an export named 'listarReservas'`), impedindo que os demais testes unitários do arquivo rodassem na fase vermelha (embora os 2 testes HTTP de `test/app.test.js` tenham falhado nas asserções reais).

**O que nós decidimos (e o agente não podia decidir):**
- Retornar `404` ao filtrar por uma sala inexistente (mantendo consistência com `POST /reservas`) e registrar o critério como `CA-4` na `SPEC-001`.

**Custo e tempo:** ~4 minutos

**O que faríamos diferente:**
- Criar um stub mínimo da função (`export function listarReservas() {}`) ou separar o teste para ver todos os testes antigos continuarem verdes enquanto só os novos falham na asserção.

---

## Entrada 4 · Desafio Aula 1 (Duração máxima — CA-5) · 28/11/2026

**O que pedimos ao agente:**
1. `Critique este CA antes de implementar: **CA-5** · Não se pode reservas uma sala por mais de 4 horas`
2. Definimos todas as decisões de negócio (exatamente 4h aceito, 400 com mensagem do limite máximo, exceção para `auditorio`, horários encostados independentes e CA-3 com prioridade sobre CA-5).

**3 acertos do agente:**
- Criticou o critério antes de codar no formato de revisão de SPEC, apontando falta de status HTTP, borda de 4h exatas, exceção de auditório, virada de meia-noite e ordem de prioridade com o CA-3;
- Traduziu todas as 5 decisões em critérios testáveis na `SPEC-001` e em 5 testes unitários (provando a falha vermelha sem quebrar os testes existentes antes de implementar);
- Manteve a implementação mínima e pura em `src/reservas.js` comparando milissegundos (`fim - inicio > DURACAO_MAXIMA_MS`) logo após o CA-3.

**Erros do agente (pelo menos 1, com evidência):**
- Ao propor a seção "Fora de escopo" na crítica, o agente sugeriu deixar "exceção por sala (auditório)" fora de escopo sem saber a nossa necessidade real — nós corrigimos a decisão e incluímos a exceção explícita do `auditorio` no `CA-5`. (Além disso, a exceção ficou acoplada ao ID `'auditorio'` em `src/reservas.js:34` em vez de um atributo de configuração em `src/salas.js`.)

**O que nós decidimos (e o agente não podia decidir):**
- Exatamente 4 horas é aceito; acima disso devolve `400` informando o limite máximo; o `auditorio` fica fora do limite; horários encostados são independentes; e o CA-3 tem prioridade sobre o CA-5.

**Custo e tempo:** ~2 minutos

**O que faríamos diferente:**
- Se surgirem outras salas sem limite (ou com limites diferentes), mover `duracaoMaximaHoras` para o cadastro das salas em `src/salas.js` em vez de checar o ID `'auditorio'` diretamente na regra.


---

## Entrada 2 · Aula 2 · 18/12/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. `/revisar-spec docs/specs/SPEC-002-cancelar-reserva.md`
2. "Leia o AGENTS.md. O que você precisaria saber para trabalhar do jeito do nosso grupo? Não altere nada."
3. "Crie a skill `.claude/skills/mensagem-de-erro/SKILL.md` no modelo da `escrever-teste`: como escrever mensagem de erro aqui."

**3 acertos do agente:**
- Apontou ambiguidades na SPEC-002 (quem pode cancelar, o que acontece com reserva já iniciada).
- Estruturou a skill `mensagem-de-erro` no mesmo formato enxuto da `escrever-teste`, com exemplo prático.
- Manteve o "Fora de escopo" explícito para evitar que a implementação futura invente autenticação ou e-mail.

**Erros do agente (pelo menos 1, com evidência):**
- Na primeira revisão, o agente sugeriu adicionar autenticação JWT na SPEC-002, sendo que estava fora de escopo do projeto-modelo.

**O que nós decidimos (e o agente não podia decidir):**
- Apenas o `responsavel` original pode cancelar (secretaria/admin ficou fora de escopo) e reservas já iniciadas (`inicio <= agora`) não podem ser canceladas.

**Custo e tempo:** sessão local · ~10 min

**O que faríamos diferente:**
- Deixar o "Fora de escopo" ainda mais claro logo no primeiro rascunho da SPEC.


---

## Entrada 3 · Aula 3 · 18/12/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. "Siga a skill escrever-teste. Escreva os testes do CA-2: sobreposição, por dentro de outra, horário encostado (NÃO é conflito) e outra sala. Mostre falhando. Não implemente."
2. "Agora implemente o mínimo em `src/reservas.js` para todos passarem. Rode `npm test` inteiro."
3. "Verifique se os hooks de bloqueio de segredo e pre-commit estão protegendo o repositório."

**3 acertos do agente:**
- Escreveu os 4 cenários do CA-2 (sobreposição, interna, encostado e outra sala) antes da implementação.
- Usou comparação estrita (`inicio < r.fim && fim > r.inicio`), garantindo que horário encostado não dê conflito.
- Seguiu a skill `mensagem-de-erro` no retorno 409, informando o conflito e orientando o usuário.

**Erros do agente (pelo menos 1, com evidência):**
- Sem o teste de borda ("horário encostado"), uma troca simples de `<` por `<=` passaria despercebida e quebraria reservas sequenciais.

**O que nós decidimos (e o agente não podia decidir):**
- Confirmamos que horários encostados (14h–16h e 16h–18h) são válidos e não configuram conflito.

**Custo e tempo:** sessão local · ~11 min

**O que faríamos diferente:**
- Garantir que o teste de borda sempre acompanhe qualquer regra de intervalo de datas.


---

## Entrada 4 · Aula 4 · 18/12/2026

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. "Leia `docs/fluxo.yaml` e diga onde uma pessoa decide e o que cada etapa entrega."
2. "Implemente a SPEC-002 (`cancelarReserva` + `DELETE /reservas/:id`) seguindo os critérios CA-1 a CA-4 com testes."
3. "Leia `docs/licoes/L-01-*.md` e proponha a mudança no `fluxo.yaml` ou num subagente que evita isso."

**3 acertos do agente:**
- Mapeou claramente os portões humanos no `docs/fluxo.yaml`.
- Implementou `cancelarReserva` como função pura em `src/reservas.js` e a rota `DELETE /reservas/:id` em `src/app.js`.
- Registrou 3 lições concretas em `docs/licoes/` conectadas aos erros reais dos labs anteriores.

**Erros do agente (pelo menos 1, com evidência):**
- Sem o portão humano explícito no `fluxo.yaml`, o agente tende a avançar direto da SPEC para o código sem validar decisões de negócio.

**O que nós decidimos (e o agente não podia decidir):**
- Definimos os 3 portões humanos do fluxo: aprovação da intenção/SPEC, aprovação do plano e aprovação do PR.

**Custo e tempo:** sessão local · ~8 min

**O que faríamos diferente:**
- Manter o hábito de registrar lições curtas logo após cada erro real.
