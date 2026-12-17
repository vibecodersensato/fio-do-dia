import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ehFavorita,
  alternarFavorita,
  removerFavorita,
  listarFavoritasOrdenadas,
} from '../js/favoritas.js';

test('alternarFavorita adiciona e remove preservando modo de origem sem duplicar', () => {
  let lista = [];

  const r1 = alternarFavorita(lista, 'norm-001', 'normal', '2026-12-17T10:00:00.000Z');
  assert.equal(r1.adicionada, true);
  lista = r1.favoritas;
  assert.equal(ehFavorita(lista, 'norm-001', 'normal'), true);
  assert.equal(ehFavorita(lista, 'norm-001', 'dev'), false);

  const r2 = alternarFavorita(lista, 'dev-005', 'dev', '2026-12-17T11:00:00.000Z');
  assert.equal(r2.adicionada, true);
  lista = r2.favoritas;
  assert.equal(lista.length, 2);

  // Acionar novamente remove
  const r3 = alternarFavorita(lista, 'norm-001', 'normal');
  assert.equal(r3.adicionada, false);
  assert.equal(r3.favoritas.length, 1);
  assert.equal(ehFavorita(r3.favoritas, 'norm-001', 'normal'), false);
});

test('listarFavoritasOrdenadas exibe mais recentes primeiro e removerFavorita remove item específico', () => {
  const lista = [
    { fraseId: 'norm-001', modo: 'normal', favoritadaEm: '2026-12-15T09:00:00.000Z' },
    { fraseId: 'dev-010', modo: 'dev', favoritadaEm: '2026-12-17T12:00:00.000Z' },
    { fraseId: 'norm-002', modo: 'normal', favoritadaEm: '2026-12-16T15:00:00.000Z' },
  ];

  const ordenadas = listarFavoritasOrdenadas(lista);
  assert.deepEqual(
    ordenadas.map((f) => f.fraseId),
    ['dev-010', 'norm-002', 'norm-001']
  );

  const semItem = removerFavorita(ordenadas, 'norm-002', 'normal');
  assert.deepEqual(
    semItem.map((f) => f.fraseId),
    ['dev-010', 'norm-001']
  );
});
