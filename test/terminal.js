import rl from '../src/utils/readInterface.js'

// Substitui o teclado: cada chamada de rl.question recebe a próxima resposta da lista.
export function responderPerguntas(t, respostas) {
    const fila = [...respostas]
    return t.mock.method(rl, 'question', (pergunta, callback) => callback(fila.shift()))
}

// O readline mantém o processo vivo; todo arquivo que importa o terminal deve fechá-lo ao final.
export function fecharTerminal() {
    rl.close()
}
