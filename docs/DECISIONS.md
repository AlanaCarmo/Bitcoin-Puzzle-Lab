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
