import walletsArray from './data/wallets.js';
import { generatePublic, generateWIF } from './utils/index.js';
import chalk from 'chalk';
import fs from 'fs';

const walletsSet = new Set(walletsArray);

async function encontrarBitcoins(key, min, max) {
    let segundos = 0;
    const startTime = Date.now();

    const zeroes = Array.from({ length: 65 }, (_, i) => '0'.repeat(64 - i));

    console.log('Buscando Bitcoins...');

    // max chega como string hexadecimal (ranges.js) ou BigInt, conforme a opção do menu.
    const lastKey = BigInt(max);
    let foundKey = null;

    let running = true
    const executeLoop = async () => {
        // A faixa é inclusiva: testa de key até max, inclusive a chave inicial.
        while (running && key <= lastKey) {
            let pkey = key.toString(16);
            pkey = `${zeroes[pkey.length]}${pkey}`;

            if (Date.now() - startTime > segundos) {
                segundos += 1000;
                console.log(segundos / 1000);
                if (segundos % 10000 === 0) {
                    const tempo = (Date.now() - startTime) / 1000;
                    console.clear();
                    console.log('Resumo: ');
                    console.log('Velocidade:', (Number(key) - Number(min)) / tempo, ' chaves por segundo');
                    console.log('Chaves buscadas: ', (Number(key) - Number(min)).toLocaleString('pt-BR'));
                    console.log('Ultima chave tentada: ', pkey);

                    const filePath = 'Ultima_chave.txt';
                    const content = `Ultima chave tentada: ${pkey}`;
                    try {
                        fs.writeFileSync(filePath, content, 'utf8');
                    } catch (err) {
                        console.error('Erro ao escrever no arquivo:', err);
                    }
                }
            }

            let publicKey = generatePublic(pkey);
            if (walletsSet.has(publicKey)) {
                const tempo = (Date.now() - startTime) / 1000;
                console.log('Velocidade:', (Number(key) - Number(min)) / tempo, ' chaves por segundo');
                console.log('Tempo:', tempo, ' segundos');
                console.log('Private key:', chalk.green(pkey));
                console.log('WIF:', chalk.green(generateWIF(pkey)));

                const filePath = 'keys.txt';
                const lineToAppend = `Private key: ${pkey}, WIF: ${generateWIF(pkey)}\n`;

                try {
                    fs.appendFileSync(filePath, lineToAppend);
                    console.log('Chave escrita no arquivo com sucesso.');
                } catch (err) {
                    console.error('Erro ao escrever chave em arquivo:', err);
                }

                console.log('ACHEI!!!! 🎉🎉🎉🎉🎉')
                foundKey = pkey
                running = false
            }

            key++;
            await new Promise(resolve => setImmediate(resolve));
        }

        if (foundKey === null) {
            console.log('Faixa concluída sem achar chave.');
        }
    };

    try {
        await executeLoop();
    } catch (err) {
        if (err !== 'ACHEI!!!! 🎉🎉🎉🎉🎉') {
            console.error('Erro inesperado:', err);
            running = false
        }
    }

    console.log('Processo interrompido ou concluído.');
    return foundKey;
}



export default encontrarBitcoins;
