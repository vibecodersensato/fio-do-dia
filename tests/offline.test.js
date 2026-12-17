import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ_APP = fileURLToPath(new URL('..', import.meta.url));

test('sw.js usa apenas caminhos relativos e lista exclusivamente arquivos existentes em app/', () => {
  const conteudo = readFileSync(join(RAIZ_APP, 'sw.js'), 'utf8');
  const bloco = /ARQUIVOS_PRECACHE\s*=\s*\[([\s\S]*?)\];/.exec(conteudo);
  assert.ok(bloco, 'Lista ARQUIVOS_PRECACHE não encontrada em sw.js');

  const caminhos = Array.from(bloco[1].matchAll(/'([^']+)'/g), (m) => m[1]);
  assert.ok(caminhos.length > 10, 'Lista ARQUIVOS_PRECACHE muito curta');

  for (const caminho of caminhos) {
    assert.ok(
      caminho.startsWith('./'),
      `Caminho não relativo em sw.js: ${caminho}`
    );
    if (caminho === './') continue;
    const caminhoFisico = join(RAIZ_APP, caminho.slice(2));
    assert.equal(
      existsSync(caminhoFisico),
      true,
      `Arquivo listado no pré-cache não existe: ${caminho}`
    );
  }
});
