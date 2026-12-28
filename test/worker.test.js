import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'fs'
import { Worker } from 'worker_threads'
import { generateWIF } from '../src/utils/generators.js'
import { hex64, usarPastaTemporaria } from './helpers.js'

const LIMITE_MS = 10_000

// Inicia o worker como o main.js faz e devolve a primeira mensagem recebida (ou null após esperaMs).
function executarWorker(t, dados, esperaMs = LIMITE_MS) {
    const worker = new Worker(new URL('../src/worker.js', import.meta.url), { stdout: true, stderr: true })
    t.after(() => worker.terminate())

    return new Promise((resolve, reject) => {
        const espera = setTimeout(() => resolve(null), esperaMs)
        worker.on('message', (mensagem) => {
            clearTimeout(espera)
            resolve(mensagem)
        })
        worker.on('error', reject)
        worker.postMessage(dados)
    })
}

describe('Busca por blocos (worker, modos 4 e 5)', () => {
    it('RN-09/RN-13: avisa o processo principal e grava a chave com o prefixo "Worker para Bloco N:"', { timeout: LIMITE_MS }, async (t) => {
        usarPastaTemporaria(t)

        const mensagem = await executarWorker(t, { key: 3n, min: 3n, max: 3n, blocoId: 2, found: false })

        assert.deepEqual(mensagem, { found: true })
        const esperado = `Worker para Bloco 2: Private key: ${hex64(3n)}, WIF: ${generateWIF(hex64(3n))}\n`
        assert.equal(fs.readFileSync('keys.txt', 'utf8'), esperado)
    })

    it('RN-12: sorteia chaves somente dentro dos limites do bloco', { timeout: LIMITE_MS }, async (t) => {
        usarPastaTemporaria(t)

        // Bloco 0x8 a 0x14: as vizinhas 0x7 e 0x15 também são carteiras e só seriam achadas fora do bloco.
        const mensagem = await executarWorker(t, { key: 8n, min: 8n, max: 0x14n, blocoId: 1, found: false })

        assert.deepEqual(mensagem, { found: true })
        assert.match(fs.readFileSync('keys.txt', 'utf8'), new RegExp(`Private key: ${hex64(8n)},`))
    })

    it('RN-13: com aviso de chave já encontrada, o worker não busca nem grava', { timeout: LIMITE_MS }, async (t) => {
        usarPastaTemporaria(t)

        const mensagem = await executarWorker(t, { key: 3n, min: 3n, max: 3n, blocoId: 1, found: true }, 500)

        assert.equal(mensagem, null)
        assert.equal(fs.existsSync('keys.txt'), false)
    })
})
