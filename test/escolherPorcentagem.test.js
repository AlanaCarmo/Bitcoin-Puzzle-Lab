import { describe, it, after } from 'node:test'
import assert from 'node:assert/strict'
import escolherPorcentagem from '../src/utils/escolherPorcentagem.js'
import { capturarConsole } from './helpers.js'
import { responderPerguntas, fecharTerminal } from './terminal.js'

const MIN = 2n ** 69n
// Faixa de 2^62 + 4 chaves: não cabe exata em Number, então detecta perda de precisão.
const MAX = MIN + 2n ** 62n + 4n

after(fecharTerminal)

describe('Modo 2: início por porcentagem', () => {
    it('Modo 2: com 0, a busca começa no mínimo', async (t) => {
        capturarConsole(t)
        responderPerguntas(t, ['0'])

        const [, , chave] = await escolherPorcentagem(MIN, MAX)

        assert.equal(chave, MIN)
    })

    it('Modo 2: com 1, a busca começa no máximo', async (t) => {
        capturarConsole(t)
        responderPerguntas(t, ['1'])

        const [, , chave] = await escolherPorcentagem(MIN, MAX)

        assert.equal(chave, MAX)
    })

    it('Modo 2: início = mínimo + (máximo - mínimo) x número, exato acima de 2^53', async (t) => {
        capturarConsole(t)
        responderPerguntas(t, ['0.25'])

        const [, , chave] = await escolherPorcentagem(MIN, MAX)

        assert.equal(chave, MIN + 2n ** 60n + 1n)
    })

    it('Modo 2: número fora de 0 a 1 é recusado e a pergunta se repete', async (t) => {
        capturarConsole(t)
        const pergunta = responderPerguntas(t, ['1.5', '-0.1', '0'])

        const [, , chave] = await escolherPorcentagem(MIN, MAX)

        assert.equal(pergunta.mock.callCount(), 3)
        assert.equal(chave, MIN)
    })
})
