import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import escolherPorcentagemBlocos from '../src/utils/escolherPorcentagemBlocos.js'
import { capturarConsole } from './helpers.js'

// Carteira 5: 0x10 a 0x1f, então máximo - mínimo = 15.
const MIN = '0x10'
const MAX = '0x1f'

describe('Divisão em blocos (RN-11)', () => {
    it('RN-11: o bloco i começa em mínimo + tamanho x i, com tamanho = (máximo - mínimo) / N inteiro', async (t) => {
        capturarConsole(t)

        const blocos = await escolherPorcentagemBlocos(MIN, MAX, 3)

        assert.deepEqual(blocos.map((bloco) => bloco.inicio), [0x10n, 0x15n, 0x1an])
    })

    it('RN-11: o último bloco termina no máximo da faixa, absorvendo o resto da divisão', async (t) => {
        capturarConsole(t)

        const blocos = await escolherPorcentagemBlocos(MIN, MAX, 4)

        assert.equal(blocos.length, 4)
        assert.equal(blocos.at(-1).fim, 0x1fn)
    })

    it('RN-11: blocos são contíguos, sem lacuna nem sobreposição, mesmo acima de 2^53', async (t) => {
        capturarConsole(t)
        const min = 2n ** 69n
        const max = 2n ** 70n - 1n

        const blocos = await escolherPorcentagemBlocos(min, max, 7)

        assert.equal(blocos[0].inicio, min)
        for (let i = 1; i < blocos.length; i++) {
            assert.equal(blocos[i].inicio, blocos[i - 1].fim + 1n, `início do bloco ${i + 1}`)
        }
        assert.equal(blocos.at(-1).fim, max)
    })

    it('RN-11: com N = 1, um único bloco cobre a faixa inteira', async (t) => {
        capturarConsole(t)

        const blocos = await escolherPorcentagemBlocos(MIN, MAX, 1)

        assert.deepEqual(blocos, [{ inicio: 0x10n, fim: 0x1fn }])
    })

    it('RN-11: os blocos são impressos antes da busca', async (t) => {
        const linhas = capturarConsole(t)

        await escolherPorcentagemBlocos(MIN, MAX, 2)

        assert.ok(linhas.includes('Bloco 1:'))
        assert.ok(linhas.includes('Bloco 2:'))
    })
})
