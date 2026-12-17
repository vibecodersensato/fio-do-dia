import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VERSAO_ESQUEMA,
  CHAVE_STORAGE,
  criarEstadoInicial,
  migrarEstado,
  carregarEstado,
  salvarEstado,
} from '../js/estado.js';

function criarStorageMemoria() {
  const mapa = new Map();
  return {
    getItem: (chave) => (mapa.has(chave) ? mapa.get(chave) : null),
    setItem: (chave, valor) => mapa.set(chave, String(valor)),
  };
}

test('carregarEstado e salvarEstado persistem e retomam o estado local sem perdas', () => {
  const storage = criarStorageMemoria();
  const inicial = criarEstadoInicial();
  inicial.baralhoNormal = {
    ordemIds: ['norm-001', 'norm-002'],
    indiceAtual: 1,
    ultimaFraseCicloAnterior: 'norm-010',
  };
  inicial.favoritas = [{ fraseId: 'norm-001', modo: 'normal', favoritadaEm: '2026-12-17' }];

  assert.equal(salvarEstado(storage, inicial), true);

  const carregado = carregarEstado(storage);
  assert.equal(carregado.armazenamentoDisponivel, true);
  assert.equal(carregado.estado.versaoEsquema, VERSAO_ESQUEMA);
  assert.deepEqual(carregado.estado.baralhoNormal, inicial.baralhoNormal);
  assert.deepEqual(carregado.estado.favoritas, inicial.favoritas);
});

test('migrarEstado preserva dados existentes de versões anteriores ou parciais', () => {
  const legado = {
    versaoEsquema: 0,
    devDesbloqueado: true,
    sequencia: { atual: 4, maior: 12, dataUltimaVisita: '2026-12-16' },
    favoritas: [{ fraseId: 'norm-005', modo: 'normal' }],
  };

  const migrado = migrarEstado(legado);
  assert.equal(migrado.versaoEsquema, VERSAO_ESQUEMA);
  assert.equal(migrado.devDesbloqueado, true);
  assert.equal(migrado.sequencia.maior, 12);
  assert.equal(migrado.favoritas.length, 1);
  assert.deepEqual(migrado.baralhoNormal.ordemIds, []);
});

test('carregarEstado tolera JSON corrompido e indisponibilidade do armazenamento', () => {
  const storageCorrompido = criarStorageMemoria();
  storageCorrompido.setItem(CHAVE_STORAGE, '{json quebrado');

  const resCorrompido = carregarEstado(storageCorrompido);
  assert.equal(resCorrompido.armazenamentoDisponivel, false);
  assert.equal(resCorrompido.estado.modoAtual, 'normal');

  const storageBloqueado = {
    getItem() {
      throw new Error('Bloqueado');
    },
    setItem() {
      throw new Error('Quota cheia');
    },
  };

  const resBloqueado = carregarEstado(storageBloqueado);
  assert.equal(resBloqueado.armazenamentoDisponivel, false);
  assert.equal(salvarEstado(storageBloqueado, resBloqueado.estado), false);
});

test('migrarEstado preserva modo dev, formato escolhido e ids da última tentativa da prova', () => {
  const salvo = {
    versaoEsquema: 1,
    modoAtual: 'dev',
    devDesbloqueado: true,
    formatoDev: 'comentario',
    ultimaFalhaProvaEm: 1700000000000,
    ultimosDesafiosIds: ['dev-q-001', 'dev-q-002', 'dev-q-003'],
    baralhoDev: { ordemIds: ['dev-001', 'dev-002'], indiceAtual: 1, ultimaFraseCicloAnterior: null },
  };

  const migrado = migrarEstado(salvo);
  assert.equal(migrado.modoAtual, 'dev');
  assert.equal(migrado.devDesbloqueado, true);
  assert.equal(migrado.formatoDev, 'comentario');
  assert.equal(migrado.ultimaFalhaProvaEm, 1700000000000);
  assert.deepEqual(migrado.ultimosDesafiosIds, ['dev-q-001', 'dev-q-002', 'dev-q-003']);
  assert.equal(migrado.baralhoDev.indiceAtual, 1);
});
