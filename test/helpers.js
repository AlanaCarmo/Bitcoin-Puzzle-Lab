import fs from 'fs'
import os from 'os'
import path from 'path'

export function hex64(chave) {
    return chave.toString(16).padStart(64, '0')
}

// Silencia o console e devolve as linhas impressas, sem cores, para asserções sobre a saída.
export function capturarConsole(t) {
    const linhas = []
    t.mock.method(console, 'log', (...args) => {
        linhas.push(args.join(' ').replace(/\x1b\[[0-9;]*m/g, ''))
    })
    t.mock.method(console, 'clear', () => {})
    return linhas
}

// Executa o teste em uma pasta temporária para nunca tocar no keys.txt real.
export function usarPastaTemporaria(t) {
    const original = process.cwd()
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'btc-test-'))
    process.chdir(pasta)
    t.after(() => {
        process.chdir(original)
        fs.rmSync(pasta, { recursive: true, force: true })
    })
    return pasta
}
