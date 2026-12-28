import { describe, it, after } from 'node:test'
import assert from 'node:assert/strict'
import escolherMinimo from '../src/utils/escolherMinimo.js'
import { responderPerguntas, fecharTerminal } from './terminal.js'

after(fecharTerminal)

describe('Modo 3: início digitado em hexadecimal', () => {
    it('Modo 3: aceita hexadecimal com prefixo 0x', async (t) => {
        responderPerguntas(t, ['0x1a'])

        const [, chave] = await escolherMinimo(1n)

        assert.equal(chave, 26n)
    })

    it('Modo 3: aceita hexadecimal sem prefixo', async (t) => {
        responderPerguntas(t, ['1a'])

        const [, chave] = await escolherMinimo(1n)

        assert.equal(chave, 26n)
    })

    it('Modo 3: aceita prefixo 0X maiúsculo e dígitos maiúsculos', async (t) => {
        responderPerguntas(t, ['0X1A'])

        const [, chave] = await escolherMinimo(1n)

        assert.equal(chave, 26n)
    })

    it('Modo 3: chave de 64 caracteres é lida sem perda de precisão', async (t) => {
        const hex = 'c0de00000000000000000000000000000000000000000000327ef00cb3ffffff'
        responderPerguntas(t, [hex])

        const [min, chave] = await escolherMinimo(1n)

        assert.equal(chave, BigInt('0x' + hex))
        assert.equal(min, chave)
    })
})
