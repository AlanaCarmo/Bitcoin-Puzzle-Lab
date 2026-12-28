# Gaps

Lacunas conhecidas do projeto e do ambiente, com a mitigação quando houver. Gaps que viram correção de código são acompanhados como task em `docs/tasks.md`.

## G-01 Sem testes automatizados

- Gap: a base de testes existe (`test/`, D-03), mas RN-10, RN-12 (limite de memória), RN-13 (encerramento pelo processo principal), RN-14, RN-16 e RN-17 seguem sem teste, pois exigem mudança no código. O RNF-04 do `requirements.md` ("não há testes") ficou desatualizado.
- Mitigação: rodar `npm test` em Docker (G-02). Cobrir as regras restantes quando as tasks de código as tornarem testáveis.

## G-02 Node.js ausente na máquina de desenvolvimento

- Gap: `node` não está instalado localmente; não é possível rodar o programa nem testes direto no host.
- Mitigação: rodar o programa em Docker (`docker build -t bitcoin-puzzle-lab .`) e os testes em contêiner `node:20` temporário, com o comando da seção "Testes" do `CLAUDE.md` (D-05).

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

## G-08 Entradas sem regra definida

- Gap: o `requirements.md` não define o resultado de três entradas, que ficaram sem teste:
  - RN-01: `"5abc"` é aceito como 5 pelo `parseInt` e depois quebra em `ranges[NaN]`.
  - Modo 3: hexadecimal inválido lança `SyntaxError`.
  - RN-11: faixa com menos chaves que blocos gera blocos com fim antes do início.
- Mitigação: definir a regra no `requirements.md` antes de testar. O hex inválido já tem aceite na T-04.

## G-09 Modo 1 descrito como "a partir do mínimo"

- Gap: a tabela de modos do `requirements.md` diz "sequencial a partir do mínimo da faixa", mas a chave mínima não é testada; o teste fixa o início em mínimo + 1, por decisão da usuária (D-03). Isso conflita com o aceite da T-01.
- Mitigação: deixar explícito no `requirements.md` e revisar o aceite da T-01 quando ela for implementada.

## G-10 Contagem de chaves sem teste acima de 2^53

- Gap: a RN-05 pede o número de chaves igual a máximo - mínimo, mas `escolherCarteira.js` usa `parseInt(BigInt)` e arredonda acima de 2^53 (carteira 70 exibe `590.295.810.358.705.700.000` em vez de `590.295.810.358.705.651.711`). O teste que expunha isso foi removido; só a carteira 161 é verificada.
- Mitigação: T-04. Recriar o teste junto com a correção.
