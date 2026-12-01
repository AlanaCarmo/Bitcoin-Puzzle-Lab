# Gaps

Lacunas conhecidas do projeto e do ambiente, com a mitigação quando houver. Gaps que viram correção de código são acompanhados como task em `docs/tasks.md`.

## G-01 Sem testes automatizados

- Gap: não existe nenhum teste; regressões na busca ou na derivação de endereço só aparecem rodando o programa.
- Mitigação: T-08 (testes com `node --test`). Até lá, validar lógica com faixas minúsculas (carteiras 1 a 10).

## G-02 Node.js ausente na máquina de desenvolvimento

- Gap: `node` não está instalado localmente; não é possível rodar o programa nem testes direto no host.
- Mitigação: executar e validar em Docker (`docker build -t bitcoin-puzzle-lab .`), conforme a regra de ambientes de integração em Docker.

## G-03 Chaves privadas em texto puro

- Gap: `keys.txt` guarda chaves privadas sem criptografia e com a permissão padrão do sistema (RN-09, RNF-03).
- Mitigação: `*.txt` no `.gitignore` (D-01). Permissão 600 e diretório único em T-06.

## G-04 Interface web exposta na rede

- Gap: a página inicial e o socket.io não exigem autenticação, o servidor escuta em todas as interfaces e a senha aparece no terminal ao ser criada.
- Mitigação: T-05. Até lá, usar a interface web só em rede confiável ou não ativá-la.

## G-05 Consulta de saldo revela endereços a terceiro

- Gap: a interface web consulta `blockchain.info` com os endereços públicos, o que expõe ao serviço o IP e o interesse nesses endereços. Chaves privadas não são enviadas.
- Mitigação: nenhuma no código; é a única chamada externa permitida. Não ativar a interface web quando isso for relevante.

## G-06 Viabilidade limitada da busca

- Gap: a busca por força bruta só termina em faixas pequenas; da carteira 55 em diante é inviável em uma máquina comum.
- Mitigação: nenhuma; é um limite do problema. Documentado em `docs/tasks.md` (Observação sobre a viabilidade) e no `CLAUDE.md`.

## G-07 Push por HTTPS sem credencial

- Gap: o remoto `origin` usa HTTPS e o git não tem credencial configurada para ele nesta máquina.
- Mitigação: push via SSH pela URL explícita, sem alterar o remoto, conferido com `git ls-remote` (regra no `CLAUDE.md`). PRs são abertos com o `gh`, já instalado e autenticado.
