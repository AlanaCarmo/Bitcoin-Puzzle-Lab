import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';

// O worker grava keys.txt no diretório atual; o teste roda isolado em um diretório temporário.
const workerPath = new URL('../src/worker.js', import.meta.url);
const originalDir = process.cwd();
let tempDir;

before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'worker-'));
    process.chdir(tempDir);
});

after(() => {
    process.chdir(originalDir);
    fs.rmSync(tempDir, { recursive: true, force: true });
});

// Envia um bloco ao worker e devolve a primeira mensagem recebida.
async function runBlock(data) {
    const worker = new Worker(workerPath);
    try {
        const message = new Promise((resolve, reject) => {
            worker.once('message', resolve);
            worker.once('error', reject);
        });
        worker.postMessage({ blocoId: 1, found: false, ...data });
        return await message;
    } finally {
        await worker.terminate();
    }
}

// Carteira 3: faixa 4..7, chave 7.
const KEY_SEVEN = '0'.repeat(63) + '7';

test('modo sequencial envia completed ao terminar um bloco sem chave', { timeout: 5000 }, async () => {
    const message = await runBlock({ key: 4n, min: 4n, max: 6n, blocoId: 2 });

    assert.deepEqual(message, { completed: true, blocoId: 2 });
});

test('modo sequencial testa a chave inicial e a final do bloco', { timeout: 5000 }, async () => {
    assert.deepEqual(await runBlock({ key: 7n, min: 7n, max: 7n }), { found: true });
    assert.deepEqual(await runBlock({ key: 4n, min: 4n, max: 7n }), { found: true });
});

test('modo aleatório encontra a chave do bloco', { timeout: 5000 }, async () => {
    const message = await runBlock({ key: 4n, min: 4n, max: 7n, random: true });

    assert.deepEqual(message, { found: true });
    const keys = fs.readFileSync(path.join(tempDir, 'keys.txt'), 'utf8');
    assert.match(keys, new RegExp(`Worker para Bloco 1: Private key: ${KEY_SEVEN}, WIF: \\w+\\n`));
});
