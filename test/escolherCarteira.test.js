import { describe, it, after } from 'node:test'
import assert from 'node:assert/strict'
import escolherCarteira from '../src/utils/escolherCarteira.js'
import ranges from '../src/data/ranges.js'
import { capturarConsole } from './helpers.js'
import { responderPerguntas, fecharTerminal } from './terminal.js'

const PERGUNTA = 'Escolha uma carteira: '

function linhaComecandoPor(linhas, prefixo) {
    return linhas.find((linha) => linha.startsWith(prefixo))
}

after(fecharTerminal)

describe('Escolha da carteira (RN-01)', () => {
    it('RN-01: aceita a carteira 1, limite inferior', async (t) => {
        capturarConsole(t)
        responderPerguntas(t, ['1'])

        const [, , chave] = await escolherCarteira(PERGUNTA)

        assert.equal(chave, 1n)
    })

    it('RN-01: aceita a carteira 161, limite superior', async (t) => {
        capturarConsole(t)
        responderPerguntas(t, ['161'])

        const [, , chave] = await escolherCarteira(PERGUNTA)

        assert.equal(chave, BigInt(ranges[160].min))
    })

    it('RN-01: recusa 0 e 162 e repete a pergunta até receber valor válido', async (t) => {
        capturarConsole(t)
        const pergunta = responderPerguntas(t, ['0', '162', '2'])

        const [, , chave] = await escolherCarteira(PERGUNTA)

        assert.equal(pergunta.mock.callCount(), 3)
        assert.equal(chave, 2n)
    })

    it('RN-01: recusa texto não numérico e repete a pergunta', async (t) => {
        capturarConsole(t)
        const pergunta = responderPerguntas(t, ['abc', '3'])

        const [, , chave] = await escolherCarteira(PERGUNTA)

        assert.equal(pergunta.mock.callCount(), 2)
        assert.equal(chave, 4n)
    })
})

describe('Status e número de chaves da carteira (RN-04, RN-05)', () => {
    it('RN-04: 78 faixas com status 1 (encontrada) e 83 com status 0', () => {
        const encontradas = ranges.filter((faixa) => faixa.status === 1).length
        const naoEncontradas = ranges.filter((faixa) => faixa.status === 0).length

        assert.equal(encontradas, 78)
        assert.equal(naoEncontradas, 83)
    })

    it('RN-04: carteira já encontrada exibe o status e ainda libera a busca', async (t) => {
        const linhas = capturarConsole(t)
        responderPerguntas(t, ['1'])

        const [min, max, chave] = await escolherCarteira(PERGUNTA)

        assert.equal(linhaComecandoPor(linhas, 'Status:'), 'Status:  Encontrada')
        assert.deepEqual([min, max, chave], [ranges[0].min, ranges[0].max, 1n])
    })

    it('RN-05: exibe número possível de chaves = máximo - mínimo (carteira 161)', async (t) => {
        const linhas = capturarConsole(t)
        responderPerguntas(t, ['161'])

        await escolherCarteira(PERGUNTA)

        assert.equal(linhaComecandoPor(linhas, 'Numero possivel de chaves:'), 'Numero possivel de chaves: 16.777.215')
    })

    it('RN-05: número de chaves é exato em faixas acima de 2^53 (carteira 70)', async (t) => {
        const linhas = capturarConsole(t)
        responderPerguntas(t, ['70'])

        await escolherCarteira(PERGUNTA)

        const esperado = (2n ** 69n - 1n).toLocaleString('pt-BR')
        assert.equal(linhaComecandoPor(linhas, 'Numero possivel de chaves:'), `Numero possivel de chaves: ${esperado}`)
    })
})
