import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import encontrarBitcoins from '../src/bitcoin-find.js';

// A busca grava keys.txt no diretório atual; o teste roda isolado em um diretório temporário.
const originalDir = process.cwd();
let tempDir;

before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitcoin-find-'));
    process.chdir(tempDir);
});

after(() => {
    process.chdir(originalDir);
    fs.rmSync(tempDir, { recursive: true, force: true });
});

const KEY_ONE = '0'.repeat(63) + '1';

test('testa a chave inicial (carteira 1, faixa 1..1)', { timeout: 5000 }, async () => {
    const found = await encontrarBitcoins(1n, 1n, 1n);

    assert.equal(found, KEY_ONE);
    const keys = fs.readFileSync(path.join(tempDir, 'keys.txt'), 'utf8');
    assert.match(keys, new RegExp(`^Private key: ${KEY_ONE}, WIF: \\w+\\n$`));
});

test('encerra no max da faixa quando a chave não está nela', { timeout: 5000 }, async () => {
    // A chave 2 não gera nenhum dos endereços de wallets.js.
    const found = await encontrarBitcoins(2n, 2n, 2n);

    assert.equal(found, null);
});
