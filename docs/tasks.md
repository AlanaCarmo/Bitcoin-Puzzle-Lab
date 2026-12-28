# Tarefas (backlog)

Cada tarefa vem dos pontos de atenção (PA) levantados na leitura do código. Estado: `[ ]` aberta, `[x]` feita. Ao concluir, marque aqui e atualize a spec e `requirements.md`. O campo `Origem` lista os IDs anteriores à consolidação (ver D-02 em `docs/DECISIONS.md`).

Prioridade sugerida: busca (T-01 a T-04), depois segurança (T-05 e T-06), depois higiene e qualidade (T-07 a T-09).

## Busca

- [ ] **T-01** Busca sequencial: testar a chave inicial e parar quando `key` passar do `max` da faixa, avisando "faixa concluída sem achar chave".
  Origem: T-01, T-02 (PA-01, PA-02).
  Aceite: em faixa pequena, a chave inicial é encontrada; sem a chave na faixa, o programa termina sozinho.
- [ ] **T-02** Dar sentido às opções 4 e 5: opção 4 sequencial por bloco (parando no fim e enviando `completed`), opção 5 aleatória. Respeitar a flag `random` no worker.
  Origem: T-03 (PA-03).
  Aceite: a opção 4 percorre cada bloco em ordem e encerra; a opção 5 mantém o sorteio.
- [ ] **T-03** Worker: sortear o deslocamento com `BigInt` (sem `Number(totalChaves)`), corrigir o progresso percentual e fazer o laço ceder ao event loop (o `continue` em `src/worker.js` nunca cede, então mensagens do processo principal não são processadas).
  Origem: T-04, T-05 (PA-04, PA-05) e item novo.
  Aceite: nenhuma conversão de `total` para `Number` em `worker.js`; progresso diferente de 0% em blocos pequenos; o worker para ao receber o aviso de chave encontrada.
- [ ] **T-04** Validar entradas do menu: hex da opção 3 em `escolherMinimo.js` (entrada inválida hoje lança erro) e contagem de chaves em `escolherCarteira.js` (`parseInt(BigInt)` perde precisão e falta o +1 da faixa inclusiva).
  Origem: item novo.
  Aceite: hex inválido gera nova pergunta em vez de erro; a carteira 1 mostra 1 chave possível; a contagem é exata em faixas acima de 2^53.

## Segurança

- [ ] **T-05** Interface web: proteger `/` e o socket.io com a mesma autenticação de `/keys`, escutar só em `127.0.0.1` por padrão (opção para liberar na rede) e ocultar a senha ao digitar.
  Origem: T-06 (PA-10) e item novo.
  Aceite: sem credenciais, `/` e o socket são recusados; a senha não aparece no terminal.
- [ ] **T-06** Arquivos de saída: gravar `keys.txt`, `Ultima_chave*.txt` e `saldo.txt` em um único diretório (raiz do projeto), criar `keys.txt` com permissão 600 e tratar erro de leitura em `lerChavesWIF` (retornar lista vazia).
  Origem: T-07, T-10, T-12 (PA-07, PA-11).
  Aceite: rodar fora da raiz grava na raiz; `keys.txt` com modo 600; sem `keys.txt`, a página de chaves não quebra.

## Higiene e qualidade

- [ ] **T-07** Limpar dependências e configuração: remover `express.static` para pasta inexistente, a duplicata de `coinkey` e os pacotes não usados (`node-fetch`, `nodemon`, `postcss`, `tailwindcss`), com os arquivos de config de Tailwind e PostCSS.
  Origem: T-08, T-09 (PA-08).
  Aceite: `npm install` e `npm start` funcionam em Docker sem esses pacotes.
- [ ] **T-08** Criar testes com `node --test` para: conversão chave para hexadecimal de 64 caracteres, derivação de endereço (a chave `0x1` deve gerar `1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH`, o primeiro endereço de `wallets.js`), divisão em blocos e leitura de `ranges.js` (regra 2^(N-1) a 2^N - 1).
  Origem: T-13 (PA-09).
  Aceite: `npm test` passa em Docker.
  Andamento: base de testes criada em `test/` (D-03); `npm test` passa em Docker. Falta cobrir derivação de endereço isolada e as regras listadas em G-01.
- [ ] **T-09** Documentação: adicionar ao README a seção "O que é o projeto" e corrigir as referências desatualizadas ao Docker (tabela do README cita imagem `node:14` que clona o repositório; RNF-01 em `docs/requirements.md` cita `node:14` e `Dockerfile.local`).
  Origem: T-14 (PA-09) e item novo.
  Aceite: README e RNF-01 descrevem o `Dockerfile` atual (`node:20`, código local).

## Observação sobre a viabilidade

A busca só é realista nas faixas pequenas (a faixa da carteira 71 teria cerca de 37 milhões de anos a 1 milhão de chaves por segundo). Melhorias de desempenho só trazem ganho prático nas faixas pequenas ou médias.
