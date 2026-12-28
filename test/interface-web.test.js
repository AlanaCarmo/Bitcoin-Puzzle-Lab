import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { iniciarInterfaceWeb } from '../web-interface/app.js'
import { capturarConsole } from './helpers.js'

// Terminal simulado: responde a primeira pergunta e registra todas as perguntas feitas.
function criarTerminal(resposta) {
    const perguntas = []
    return {
        perguntas,
        question(pergunta, callback) {
            perguntas.push(pergunta)
            callback(resposta)
        }
    }
}

describe('Pergunta da interface web (RN-15)', () => {
    it('RN-15: resposta vazia usa o padrão "não" e não inicia a interface', async (t) => {
        const linhas = capturarConsole(t)
        const terminal = criarTerminal('')

        await iniciarInterfaceWeb(terminal)

        assert.ok(linhas.includes('Interface web não iniciada.'))
        assert.equal(terminal.perguntas.length, 1)
    })

    it('RN-15: resposta "n" não inicia a interface nem pede usuário e senha', async (t) => {
        const linhas = capturarConsole(t)
        const terminal = criarTerminal('n')

        await iniciarInterfaceWeb(terminal)

        assert.ok(linhas.includes('Interface web não iniciada.'))
        assert.equal(terminal.perguntas.length, 1)
    })

    it('RN-15: resposta desconhecida é tratada como "não"', async (t) => {
        const linhas = capturarConsole(t)
        const terminal = criarTerminal('talvez')

        await iniciarInterfaceWeb(terminal)

        assert.ok(linhas.includes('Interface web não iniciada.'))
        assert.equal(terminal.perguntas.length, 1)
    })
})
