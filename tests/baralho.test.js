import test from 'node:test';
import assert from 'node:assert/strict';
import {
  criarBaralho,
  obterIdAtual,
  obterProgresso,
  avancarBaralho,
  reiniciarCiclo,
  sincronizarBaralho,
} from '../js/baralho.js';

function criarRngDeterministico(semente = 42) {
  let estado = semente;
  return () => {
    estado = (estado * 1664525 + 1013904223) % 4294967296;
    return estado / 4294967296;
  };
}

test('percorrer todo o baralho não repete nenhuma frase antes do fim do ciclo', () => {
  const ids = Array.from({ length: 50 }, (_, i) => `f-${i + 1}`);
  let baralho = criarBaralho(ids, null, criarRngDeterministico(7));
  const vistas = new Set();

  for (let i = 0; i < ids.length; i += 1) {
    const idAtual = obterIdAtual(baralho);
    assert.ok(idAtual);
    assert.equal(vistas.has(idAtual), false, `Frase repetida antes do fim: ${idAtual}`);
    vistas.add(idAtual);

    const progresso = obterProgresso(baralho);
    assert.equal(progresso.vistas, i + 1);
    assert.equal(progresso.restantes, ids.length - (i + 1));

    const passo = avancarBaralho(baralho);
    if (i < ids.length - 1) {
      assert.equal(passo.cicloConcluido, false);
      baralho = passo.baralho;
    } else {
      assert.equal(passo.cicloConcluido, true);
    }
  }

  assert.equal(vistas.size, ids.length);
});

test('reiniciarCiclo nunca começa pela última frase vista no ciclo anterior (N > 1)', () => {
  const ids = ['a', 'b', 'c'];

  for (let tentativa = 0; tentativa < 50; tentativa += 1) {
    const rng = criarRngDeterministico(tentativa + 1);
    const baralhoFinal = {
      ordemIds: ['a', 'b', 'c'],
      indiceAtual: 2,
      ultimaFraseCicloAnterior: null,
    };

    const novoBaralho = reiniciarCiclo(baralhoFinal, ids, rng);
    assert.equal(novoBaralho.ordemIds.length, 3);
    assert.equal(novoBaralho.indiceAtual, 0);
    assert.equal(novoBaralho.ultimaFraseCicloAnterior, 'c');
    assert.notEqual(obterIdAtual(novoBaralho), 'c');
  }
});

test('sincronizarBaralho preserva a posição atual e inclui frases novas sem repetir as já vistas', () => {
  const salvo = {
    ordemIds: ['f-1', 'f-2', 'f-3'],
    indiceAtual: 1,
    ultimaFraseCicloAnterior: null,
  };

  const atualizado = sincronizarBaralho(
    salvo,
    ['f-1', 'f-2', 'f-3', 'f-4'],
    criarRngDeterministico(99)
  );

  assert.equal(obterIdAtual(atualizado), 'f-2');
  assert.equal(atualizado.ordemIds.length, 4);
  assert.deepEqual(atualizado.ordemIds.slice(0, 2), ['f-1', 'f-2']);
  assert.ok(atualizado.ordemIds.slice(2).includes('f-4'));
});
