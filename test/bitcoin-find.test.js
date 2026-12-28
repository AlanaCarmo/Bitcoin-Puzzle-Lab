import { describe, it, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'fs'
import encontrarBitcoins from '../src/bitcoin-find.js'
import { generateWIF } from '../src/utils/generators.js'
import { hex64, capturarConsole, usarPastaTemporaria } from './helpers.js'
import { fecharTerminal } from './terminal.js'

// Chaves conhecidas das carteiras puzzle: 1 -> 0x1, 2 -> 0x3, 3 -> 0x7, 4 -> 0x8, 5 -> 0x15.
const LIMITE_MS = 10_000

function linhasDeKeys() {
    return fs.readFileSync('keys.txt', 'utf8').split('\n').filter(Boolean)
}

describe('Busca sequencial (modos 1 a 3)', () => {
    after(fecharTerminal)

    it('RN-06/RN-09: grava em keys.txt a linha "Private key: <hex 64>, WIF: <wif>"', { timeout: LIMITE_MS }, async (t) => {
        capturarConsole(t)
        usarPastaTemporaria(t)

        await encontrarBitcoins(2n, 2n, 3n)

        const esperado = `Private key: ${hex64(3n)}, WIF: ${generateWIF(hex64(3n))}\n`
        assert.equal(fs.readFileSync('keys.txt', 'utf8'), esperado)
    })

    it('RN-09: acrescenta ao keys.txt sem apagar chaves já gravadas', { timeout: LIMITE_MS }, async (t) => {
        capturarConsole(t)
        usarPastaTemporaria(t)
        fs.writeFileSync('keys.txt', 'Private key: anterior, WIF: anterior\n')

        await encontrarBitcoins(2n, 2n, 3n)

        const linhas = linhasDeKeys()
        assert.equal(linhas.length, 2)
        assert.equal(linhas[0], 'Private key: anterior, WIF: anterior')
    })

    it('RN-09: encerra a busca depois da primeira chave encontrada', { timeout: LIMITE_MS }, async (t) => {
        capturarConsole(t)
        usarPastaTemporaria(t)

        await encontrarBitcoins(2n, 2n, 3n)
        await new Promise((resolve) => setTimeout(resolve, 100))

        assert.equal(linhasDeKeys().length, 1)
    })

    it('RN-08: encontra endereço de outra carteira, não só o da carteira escolhida', { timeout: LIMITE_MS }, async (t) => {
        capturarConsole(t)
        usarPastaTemporaria(t)

        // Faixa da carteira 2, iniciando em 6: a próxima chave (0x7) pertence à carteira 3.
        await encontrarBitcoins(6n, 2n, 3n)

        assert.match(linhasDeKeys()[0], new RegExp(`^Private key: ${hex64(7n)},`))
    })

    it('Modo 1: a busca começa em mínimo + 1 (a chave mínima não é testada)', { timeout: LIMITE_MS }, async (t) => {
        capturarConsole(t)
        usarPastaTemporaria(t)

        // 0x8 é a chave da carteira 4; sem testá-la, a próxima encontrada é 0x15 (carteira 5).
        await encontrarBitcoins(8n, 8n, 15n)

        assert.match(linhasDeKeys()[0], new RegExp(`^Private key: ${hex64(0x15n)},`))
    })
})
