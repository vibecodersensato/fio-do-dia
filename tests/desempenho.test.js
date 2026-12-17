import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarBaralho, avancarBaralho } from '../js/baralho.js';

const RAIZ_APP = fileURLToPath(new URL('..', import.meta.url));
const LIMITE_PACOTE_BYTES = 500 * 1024;
const EXTENSOES_RUNTIME = new Set(['.html', '.css', '.js', '.json', '.png', '.woff2']);

function listarArquivosRuntime(dir, acumulador = []) {
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    if (entrada.name === '.git' || entrada.name === 'tests' || entrada.name === 'urdume') {
      continue;
    }
    const caminho = join(dir, entrada.name);
    if (entrada.isDirectory()) {
      listarArquivosRuntime(caminho, acumulador);
    } else if (EXTENSOES_RUNTIME.has(extname(entrada.name).toLowerCase())) {
      acumulador.push(caminho);
    }
  }
  return acumulador;
}

test('pacote inicial completo de runtime permanece abaixo de 500 KB', () => {
  const arquivos = listarArquivosRuntime(RAIZ_APP);
  const totalBytes = arquivos.reduce((soma, arq) => soma + statSync(arq).size, 0);

  assert.ok(
    totalBytes < LIMITE_PACOTE_BYTES,
    `Pacote runtime excedeu 500 KB: ${(totalBytes / 1024).toFixed(1)} KB`
  );
});

test('trocar para a próxima frase responde bem abaixo de 100 ms', () => {
  const frases = JSON.parse(readFileSync(join(RAIZ_APP, 'data', 'frases-normal.json'), 'utf8'));
  const ids = frases.map((f) => f.id);

  let baralho = criarBaralho(ids);
  const inicio = performance.now();

  for (let i = 0; i < ids.length; i += 1) {
    const passo = avancarBaralho(baralho);
    baralho = passo.baralho;
  }

  const duracaoTotalMs = performance.now() - inicio;
  const mediaPorTrocaMs = duracaoTotalMs / ids.length;

  assert.ok(
    mediaPorTrocaMs < 100,
    `Troca de frase demorou ${mediaPorTrocaMs.toFixed(2)} ms (limite: 100 ms)`
  );
});
