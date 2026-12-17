import test from 'node:test';
import assert from 'node:assert/strict';
import { ehAmbienteTestes, gerarRelatorioValidacao } from '../js/ambiente-testes.js';

test('ehAmbienteTestes libera exclusivamente localhost e 127.0.0.1 e bloqueia produção', () => {
  assert.equal(ehAmbienteTestes('localhost'), true);
  assert.equal(ehAmbienteTestes('127.0.0.1'), true);
  assert.equal(ehAmbienteTestes('LOCALHOST'), true);

  assert.equal(ehAmbienteTestes('vibecodersensato.github.io'), false);
  assert.equal(ehAmbienteTestes('localhost.exemplo.com'), false);
  assert.equal(ehAmbienteTestes('127.0.0.2'), false);
  assert.equal(ehAmbienteTestes(''), false);
  assert.equal(ehAmbienteTestes(null), false);
});

test('gerarRelatorioValidacao confirma acervo válido quando não há recusas', () => {
  const relatorio = gerarRelatorioValidacao({
    normal: { validos: [{ id: 'n1' }], recusados: [], erroGeral: null },
    dev: { validos: [{ id: 'd1' }], recusados: [], erroGeral: null },
    desafios: { validos: [{ id: 'q1' }], recusados: [], erroGeral: null },
  });

  assert.equal(relatorio.tudoValido, true);
  assert.equal(relatorio.totalValidos, 3);
  assert.equal(relatorio.totalRecusados, 0);
  assert.equal(relatorio.recusas.length, 0);
  assert.match(relatorio.resumoTexto, /Normal: 1 válidas, 0 recusada/);
});

test('gerarRelatorioValidacao detalha itens recusados e erro geral de arquivo', () => {
  const relatorio = gerarRelatorioValidacao({
    normal: {
      validos: [{ id: 'n1' }],
      recusados: [{ indice: 2, id: 'n2', motivos: ['Texto excede o limite de 200 caracteres.'] }],
      erroGeral: null,
    },
    dev: { validos: [], recusados: [], erroGeral: 'Falha ao carregar o arquivo.' },
    desafios: { validos: [{ id: 'q1' }], recusados: [], erroGeral: null },
  });

  assert.equal(relatorio.tudoValido, false);
  assert.equal(relatorio.totalRecusados, 2);
  assert.equal(relatorio.recusas[0].origem, 'frases-normal.json');
  assert.equal(relatorio.recusas[1].origem, 'frases-dev.json');
  assert.match(relatorio.recusas[1].motivos[0], /Falha ao carregar/);
});
