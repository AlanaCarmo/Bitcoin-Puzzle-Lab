# Decisões

Registro das decisões do projeto. Cada item: contexto, decisão e consequência.

## D-01 Ignorar arquivos `.txt` no git

- Data: 2026-11-14
- Contexto: `keys.txt` guarda chaves privadas em texto puro (RN-09, RNF-03). O `CLAUDE.md` determina que o `.gitignore` ignore `*.txt`, mas a regra não existia; `keys.txt`, `Ultima_chave*.txt` e `saldo.txt` podiam ser commitados por acidente.
- Decisão: adicionar `*.txt` ao `.gitignore`, cobrindo todas as saídas da busca e da interface web.
- Consequência: nenhum `.txt` é versionado. Um `.txt` que precise entrar no repositório deve ser liberado explicitamente com `!nome.txt`.

## D-02 Consolidação do backlog

- Data: 2026-12-01
- Contexto: `docs/tasks.md` tinha 14 tasks, acima do limite de 10 do `CLAUDE.md`. A T-11 (atualizar o `Dockerfile` para `node:20`) estava obsoleta, pois o `Dockerfile` já usa `node:20` com código local. A verificação encontrou problemas sem registro: validação do hex na opção 3, contagem de chaves com `parseInt(BigInt)`, laço do worker que não cede ao event loop, senha visível na interface web e docs desatualizadas sobre o Docker.
- Decisão: fundir as tasks por área de código, incluir os problemas novos, remover a T-11 e renumerar como T-01 a T-09, com campo `Origem` apontando os IDs antigos. A décima vaga fica livre para novas melhorias.
- Consequência: referências antigas a T-xx devem ser resolvidas pelo campo `Origem`. A seção "Armadilhas conhecidas" do `CLAUDE.md` continua válida, pois aponta para o arquivo e não para IDs.

## D-03 Base de testes automatizados

- Data: 2026-12-28
- Contexto: o projeto não tinha testes (G-01, T-08). `docs/requirements.md` é a fonte oficial das regras de negócio; o código não pode ser alterado para viabilizar os testes.
- Decisão:
  - Runner nativo `node --test` com `node:assert/strict` e `t.mock`, sem dependências novas.
  - Testes em `test/<modulo>.test.js`; utilitários em `test/helpers.js` (console, pasta temporária, hex) e `test/terminal.js` (respostas simuladas ao `readline`), separados para que só os arquivos que usam o terminal o abram e fechem.
  - Comando `npm test` (`node --test test/*.test.js`), cujo padrão exclui os utilitários.
  - O resultado esperado vem do `requirements.md`. Divergências decididas pela usuária: modo 1 segue o código (a busca começa em mínimo + 1); RN-01 com `"5abc"`, modo 3 com hex inválido e RN-11 com faixa menor que o número de blocos ficaram fora (G-08). O teste da RN-05 com contagem exata acima de 2^53 foi escrito, falhou como previsto e foi removido a pedido da usuária (G-10).
  - Testes que gravam `keys.txt` rodam em pasta temporária; nenhuma chamada de rede, Docker ou `.env`.
  - Ficaram fora por exigirem mudança no código: RN-10, RN-13 (encerramento pelo processo principal), RN-12 (limite de memória), RN-14, RN-15 com resposta "sim", RN-16 e RN-17.
- Consequência: a suíte roda em Docker (`node:20`), pois não há Node no host (G-02); 34 testes passam.

## D-04 Regras do CLAUDE.md após o merge da main na branch do QA

- Data: 2026-12-28
- Contexto: o merge da `main` em `docs/claude-md-qa-pr` não teve conflito de texto, mas deixou duas regras de idioma sobrepostas e o veredito APROVADO do `qa-pr` autorizando commit e PR sem confirmação, em conflito com as regras de commit e com a skill `criar-pr`.
- Decisão: unir as regras de idioma em uma só; o APROVADO passa a exigir o ok da usuária para o commit dos testes novos e a seguir a skill `criar-pr`.
- Consequência: o QA não dispensa nenhuma aprovação; commit, push e PR seguem o fluxo de confirmação do `CLAUDE.md`.

## D-05 QA por modos e sem subir a aplicação

- Data: 2026-12-28
- Contexto: o `qa-pr` subia a aplicação em Docker a cada PR, com custo alto, mesmo quando a mudança era só documentação. O host não tem Node (G-02).
- Decisão:
  - Antes de abrir um PR, a usuária escolhe o QA: regressivo, novas alterações, completo ou não testar. A recomendação se baseia no que mudou; só documentação ou `.claude` recomenda "não testar".
  - O `qa-pr` testa só por testes automatizados, com mocks, sem subir a aplicação, e com limites de leitura e de quantidade de testes. O Docker fica restrito a um contêiner `node:20` temporário (`--rm`, usuário da máquina) para rodar `npm test`.
  - Novo veredito NÃO SE APLICA, tratado como "não testar".
  - O APROVADO continua exigindo o ok da usuária para o commit dos testes novos (mantém D-04).
- Consequência: o QA não verifica a subida da aplicação nem integrações reais; isso aparece sempre em "Não verificado". Uma `node_modules` sem permissão de escrita para o usuário leva a BLOQUEADO.
