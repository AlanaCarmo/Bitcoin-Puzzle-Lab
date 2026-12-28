# btc-finder

Programa de terminal em Node.js (ES Modules) que testa chaves privadas de Bitcoin, uma a uma, até gerar um dos 161 endereços "puzzle" listados em `src/data/wallets.js`. Tem uma interface web opcional (beta) para ver saldo e chaves encontradas. Projeto de fins educacionais.

Origem: https://github.com/lmajowka/btc-finder

## Mapa do código

- `src/main.js`: entrada. Banner, pergunta da interface web, menu (carteira + 5 modos), cria workers nos modos 4 e 5.
- `src/bitcoin-find.js`: busca sequencial (modos 1 a 3), um único processo.
- `src/worker.js`: busca aleatória dentro de um bloco (modos 4 e 5), roda em worker thread.
- `src/data/wallets.js`: os 161 endereços procurados.
- `src/data/ranges.js`: faixa (min, max) e status (1 encontrada, 0 não) de cada carteira.
- `src/utils/`: perguntas do menu e `generators.js` (`generatePublic`, `generateWIF` via `coinkey`).
- `web-interface/app.js`: Express + socket.io, porta 3000; `views/*.ejs`.

## Documentação (leia antes de mudar o comportamento)

- `docs/requirements.md`: requisitos e regras de negócio (RN-xx). Fonte da verdade do que o programa deve fazer.
- `docs/specs/`: uma spec por área (busca sequencial, busca por blocos, interface web).
- `docs/tasks.md`: backlog de melhorias com critérios de aceite (T-xx), derivado dos pontos de atenção (PA-xx).

## Testes

- Linguagem: JavaScript, Node.js 20 com ES Modules.
- Ferramenta: runner nativo `node --test` com `node:assert/strict` e `t.mock`, sem dependências extras.
- Local: `test/<modulo>.test.js`; utilitários em `test/helpers.js` e `test/terminal.js`.
- Comando: `npm test` (roda `node --test test/*.test.js`). Sem Node no host, rode em contêiner temporário: `docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/app -w /app node:20 npm test`.
- O resultado esperado de cada teste vem de `docs/requirements.md`, fonte oficial das regras de negócio. Cada teste cita a RN que protege.

## Fluxo de branch (obrigatório)

Execute este fluxo ANTES de qualquer outra tarefa, em dois momentos:
- ao iniciar uma sessão, já na primeira mensagem do usuário;
- depois que um PR for concluído (merge feito).

### Passos

1. Rode `git status --porcelain`. Se houver alterações não commitadas, PARE,
   mostre os arquivos e pergunte se deve fazer commit, stash ou cancelar.
   Nunca descarte alterações por conta própria.
2. Atualize a main:
   - `git checkout main`
   - `git pull --ff-only origin main`
   Se algum comando falhar, PARE e mostre o erro. Não use `reset --hard` nem `--force`.
3. Liste as branches abertas (ainda não mescladas na main), da mais recente
   para a mais antiga:
   - `git fetch --prune origin`
   - `git for-each-ref --sort=-committerdate --no-merged=origin/main --format='%(refname:short) | %(committerdate:relative)' refs/heads refs/remotes/origin`
   Se uma branch existir local e no remoto, mostre-a uma vez só, sem o prefixo `origin/`.
   Se houver mais de 3, mostre antes a lista completa numerada em texto.
4. Use a ferramenta AskUserQuestion para perguntar:
   "Em qual branch devemos trabalhar?"
   As opções devem seguir esta ordem:
   1. `main (Recomendado)`: voltar para a main atualizada e começar dela
   2. a 4. As 3 branches abertas mais recentes, com a data do último commit
   Se não houver branches abertas, ofereça `main (Recomendado)` e
   "Criar uma nova branch".
   Para as demais, o usuário digita o nome ou o número em "Other".
   Aguarde a resposta. Não presuma a escolha.
5. Entre na branch escolhida:
   - main: permaneça na main, já atualizada no passo 2. Antes da primeira
     alteração de arquivo, sugira um nome de branch, peça confirmação e rode
     `git checkout -b <nome>`.
   - Nova: peça o nome e rode `git checkout -b <nome>` a partir da main.
   - Existente: `git checkout <nome>` e `git pull --ff-only`, se ela tiver remoto.
6. Confirme a branch atual com `git branch --show-current` e só então comece a tarefa.

### Regras

- Nunca edite arquivos, faça commit ou push diretamente na main.
- Não pule este fluxo, mesmo que a tarefa pareça pequena.
- Se o usuário já informou a branch na mensagem, não pergunte de novo:
  execute os demais passos com ela.

## Plano de implementação

<!-- - Documente features dos itens implementados em docs/FEATURES.md -->
- Levante as melhorias necessárias, limitada a 10 itens, e registre cada uma como uma task em `docs/tasks.md`, com critérios de aceite claros.
- Apresente as tasks ao usuário uma a uma e pergunte qual deve ser implementada. Não implemente nenhuma sem solicitação explícita.
- Em cada pergunta, inclua a opção "Solicitar nova melhoria", para que o usuário possa propor itens que ainda não estejam no roadmap.
- Ao concluir uma task, faça o commit no git somente após a aprovação explícita do usuário.
- Antes de commitar, mostre a mensagem de commit sugerida e aguarde o ok.
- Alterações pedidas diretamente no prompt, fora das tasks, seguem o mesmo fluxo de envio ao GitHub: mensagem de commit sugerida, commit após aprovação, push após nova aprovação e pergunta sobre abrir PR.

## Como trabalhar neste projeto

- Responda ao usuário sempre em português (pt-br), inclusive em mensagens intermediárias, resumos, perguntas e descrições de comandos e ferramentas.
- Antes de alterar uma área, leia a spec dela e as RN envolvidas.
- Todas as decisões devem ser documentadas em docs/DECISIONS.md
- Documente eventuais gaps em docs/GAPS.md e sua mitigação se aplicavel.
- Mudança de comportamento = atualizar a spec e `docs/requirements.md` no mesmo trabalho. Mudança que corrige um item de `docs/tasks.md` = marcar o item como feito.
- Preserve as RN existentes, a menos que a tarefa peça mudá-las. Se uma RN parecer um bug, não corrija em silêncio: registre em `docs/tasks.md` ou pergunte.
- Faça mudanças pequenas e verificáveis. Para validar lógica sem rodar a busca de verdade, use faixas minúsculas (carteira 1 a 10) e as funções puras, nunca faixas grandes.
- Quando criar testes, use o runner nativo do Node (`node --test`), sem adicionar dependências sem necessidade.

## Regras obrigatórias 

- Executar exclusivamente operações de leitura em qualquer base de dados.
- Nunca criar, modificar, excluir ou reiniciar recursos.
- Nunca executar deploys ou alterações de infraestrutura.
- Nunca publicar mensagens, executar jobs ou disparar workflows.
- Nunca assumir que uma operação é segura apenas pelo nome.
- Não solicitar permissões adicionais para executar operações de escrita.
- O arquivo deve ser escrito em português, com linguagem técnica, objetiva e sem instruções redundantes.
- Priorize segurança, precisão, baixo custo de consultas.
- Regra: decisões arquiteturais relevantes devem ser questionadas ao usuario em forma de questionario cada uma todas seguindo o seguinte padrao
  - propor multiplas opções e incluir uma opção recomendada
  - para cada opção descrever "que é", "exemplo", "pros", "contras"
  - e uma opção em branco para o usuario escrever outro item se necessario
  - questionario e alternativas em pt-br
- Novas regras de definição devem ser incluidas em CLAUDE.md mediante solicitação.
- Evite puxar informações extensas para a janela de contexto, preze por uso eficiente de tokens.
- Jamais utilizar credenciais reais nos testes de integração.
- Jamais comitar na main.
- Commit só deve ser feito com aprovação explicita do usuario.
- Push exige nova aprovação explícita, solicitada após o commit aprovado. A aprovação do commit não autoriza o push.
- Push via SSH, sem alterar o remoto configurado: `git push git@github.com:AlanaCarmo/Bitcoin-Puzzle-Lab.git <branch>`. O `origin` em HTTPS não tem credencial nesta máquina. Após o push, confirmar com `git ls-remote` que o commit remoto é igual ao `HEAD` local.
- Após o push, perguntar ao usuário se é necessário abrir um PR para a `main`. A descrição do PR deve ser em português e resumir as alterações daquele PR.
- Ambientes de integração todos em docker com os itens versionados.
- Regras de escrita/criação/alteração de código:
    - Sempre usar clean code
    <!-- - regra: use logs bem estruturados -->
    - Sempre construa testes primeiro e depois implementação.
    - Em caso de bugs construa os testes para pegar o bug e entao solucione o bug
    - Sempre escrever código em ingles.
    - Todos os comentarios e documentações em markdown em portugues.
    - Não use separadores textuais, emojis, e evite poluição textual comente apenas o que for relevante com a perspectiva de lógica de código ou RN.
    - Adote sempre uma única forma de fazer cada tarefa, priorizando simplicidade e consistência.
    - Nos testes unitarios jamais utilizar credenciais de ambientes reais.

## QA antes de abrir pull request

Antes de abrir um PR, pergunte qual teste eu quero e espere minha resposta:

1. **Regressivo**: verifica se o que já existia continua funcionando.
2. **Novas alterações**: testa só o que mudou neste PR.
3. **Completo**: os dois.
4. **Não testar**: abre o PR sem QA.

- Junto com a pergunta, recomende uma opção em uma frase, com base no que mudou. Se só mudou documentação ou a pasta .claude, recomende "Não testar".
- Se eu já tiver dito a opção no pedido, não pergunte de novo.
- Nas opções 1 a 3, chame o subagente `qa-pr` informando o modo, a descrição da tarefa, os critérios de aceite e a branch de destino.
- Na opção 4, não chame o `qa-pr`. Abra o PR e escreva na descrição: "QA não executado, por decisão da autora".
- Conforme o veredito:
  - **APROVADO**: mostre a mensagem de commit dos testes novos e aguarde o ok; depois siga a skill `criar-pr`, incluindo na descrição o modo usado e o relatório.
  - **REPROVADO**: não abra o PR. Mostre as falhas e pergunte se deve corrigir.
  - **PRECISA DE DECISÃO**: não abra o PR. Mostre a regra antiga, a nova e o teste afetado, e espere minha resposta.
  - **BLOQUEADO**: não abra o PR. Diga o que impediu os testes.
  - **NÃO SE APLICA**: siga como na opção 4 e escreva na descrição: "QA não se aplica: a mudança não tem código".
- Se o código mudar depois da aprovação, rode de novo no mesmo modo.

## Convenções do código

- ES Modules (`import`/`export`), sem CommonJS.
- Nomes de funções e mensagens ao usuário em português, como no restante do projeto.
- Indentação de 4 espaços em `src/`.
- Chaves e faixas são `BigInt`. Nunca converta chave para `Number` (perde precisão acima de 2^53).
- Chave privada em texto = 64 caracteres hexadecimais, com zeros à esquerda.

## Cuidados

- `keys.txt` guarda chaves privadas em texto puro. Nunca commitar, imprimir em log de CI nem colar em conversas. O `.gitignore` já ignora `*.txt`; mantenha assim.
- Não rode buscas longas em faixas grandes (carteira 55 em diante é inviável). Não faça benchmark sem avisar a pessoa.
- A única chamada de rede do código Node é `GET https://blockchain.info/balance?active=<endereços>` na interface web, com endereços públicos. Não envie chaves privadas para fora da máquina.
- Não adicione telemetria, nem novas chamadas externas, sem pedido explícito.

## Armadilhas conhecidas (ver docs/tasks.md)

- A busca sequencial não testa a chave inicial e não para no máximo da faixa.
- Os modos 4 e 5 são idênticos (a flag `random` é ignorada no worker) e o worker nunca envia `completed`.
- O sorteio usa `Number(total)` e perde precisão em faixas com mais de 2^53 chaves.
- Vários pacotes do `package.json` não são usados (`node-fetch`, `nodemon`, `postcss`, `tailwindcss`); `coinkey` aparece duas vezes.
