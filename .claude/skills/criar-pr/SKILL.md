---
name: criar-pr
description: Use ao abrir ou editar um pull request neste projeto, depois de um push aprovado.
---

# Criar PR

## Quando

Depois de cada push confirmado com `git ls-remote`, pergunte ao usuário se é necessário abrir um PR para a `main`. Só abra com o sim explícito.

## Escopo

- Liste os commits que entram no PR comparando com a `main` remota: `git fetch git@github.com:AlanaCarmo/Bitcoin-Puzzle-Lab.git main` e depois `git log --oneline FETCH_HEAD..HEAD` (o fetch pela URL SSH não atualiza `origin/main`). Commits que já estão na `main` (por exemplo, de um PR anterior já mergeado) não entram na descrição.
- Verifique se já existe PR para a branch: `gh pr list --head <branch> --state all`.

## Título e descrição

- Título no formato do commit: `tipo: descrição curta`, em português (tipo: feat, fix, docs ou refactor).
- Descrição em português, resumida, só com as alterações daquele PR:

```markdown
## Resumo

Uma ou duas frases com o objetivo, citando a task (T-xx) quando houver.

## Alterações

- **Área:** o que mudou e por quê.

## Como verificar

Comandos que comprovam a mudança, rodando em Docker.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- Mostre título e descrição ao usuário antes de abrir.

## Abrir

Grave a descrição em um arquivo no scratchpad e use `--body-file`, nunca o texto inline:

```bash
gh pr create --repo AlanaCarmo/Bitcoin-Puzzle-Lab --base main --head <branch> --title "<título>" --body-file <arquivo>
```

Informe o link retornado.

## Editar

- Antes de editar, confira o estado: `gh api repos/AlanaCarmo/Bitcoin-Puzzle-Lab/pulls/<n> --jq '.state, .merged'`. Se já foi mergeado, avise o usuário antes.
- `gh pr edit` falha neste repositório por causa do Projects (classic) descontinuado. Use a API REST:

```bash
gh api -X PATCH repos/AlanaCarmo/Bitcoin-Puzzle-Lab/pulls/<n> -f title="<título>" -F body=@<arquivo>
```

## Nunca

- Fazer merge do PR.
- Abrir PR a partir da `main`.
