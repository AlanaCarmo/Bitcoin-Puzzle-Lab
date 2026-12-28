import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import ranges from '../src/data/ranges.js'

describe('Faixas das carteiras (RN-02, RN-03)', () => {
    it('RN-01/RN-02: existem exatamente 161 faixas, uma por carteira', () => {
        assert.equal(ranges.length, 161)
    })

    it('RN-02: a carteira N (1 a 160) vai de 2^(N-1) até 2^N - 1', () => {
        for (let n = 1; n <= 160; n++) {
            const faixa = ranges[n - 1]
            const carteira = BigInt(n)
            assert.equal(BigInt(faixa.min), 2n ** (carteira - 1n), `mínimo da carteira ${n}`)
            assert.equal(BigInt(faixa.max), 2n ** carteira - 1n, `máximo da carteira ${n}`)
        }
    })

    it('RN-03: a carteira 161 tem faixa própria com 16.777.216 chaves', () => {
        const faixa = ranges[160]
        const min = BigInt(faixa.min)
        const max = BigInt(faixa.max)

        assert.equal(min, 0xC0DE00000000000000000000000000000000000000000000327ef00cb3000000n)
        assert.equal(max, 0xC0DE00000000000000000000000000000000000000000000327ef00cb3ffffffn)
        assert.equal(max - min + 1n, 16_777_216n)
    })
})
