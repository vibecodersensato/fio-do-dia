import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESAFIOS_POR_PROVA,
  ESPERA_REPROVACAO_MS,
  obterTempoEsperaRestanteMs,
  sortearDesafios,
  avaliarResposta,
  avaliarResultadoProva,
} from '../js/prova.js';

function criarBanco(qtd) {
  return Array.from({ length: qtd }, (_, i) => ({
    id: `q-${i + 1}`,
    pergunta: `Pergunta ${i + 1}?`,
    alternativas: ['A) 1', 'B) 2', 'C) 3', 'D) 4'],
    respostaCerta: 'B',
    explicacao: `Explicação ${i + 1}.`,
  }));
}

test('sortearDesafios seleciona 3 desafios distintos e evita os da tentativa anterior', () => {
  const banco = criarBanco(10);
  const anteriores = ['q-1', 'q-2', 'q-3'];

  const resultado = sortearDesafios(banco, anteriores);
  assert.equal(resultado.ok, true);
  assert.equal(resultado.desafios.length, DESAFIOS_POR_PROVA);

  const ids = resultado.desafios.map((d) => d.id);
  assert.equal(new Set(ids).size, 3);
  for (const id of ids) {
    assert.equal(anteriores.includes(id), false);
  }
});

test('sortearDesafios retorna indisponibilidade amigável quando há menos de 3 desafios válidos', () => {
  const resultado = sortearDesafios(criarBanco(2));
  assert.equal(resultado.ok, false);
  assert.equal(resultado.desafios.length, 0);
  assert.ok(resultado.motivo);
});

test('avaliarResposta e avaliarResultadoProva aprovam a partir de 2 acertos', () => {
  const desafio = criarBanco(1)[0];
  assert.equal(avaliarResposta(desafio, 'b').acertou, true);
  assert.equal(avaliarResposta(desafio, 'A').acertou, false);

  assert.equal(avaliarResultadoProva(0).aprovado, false);
  assert.equal(avaliarResultadoProva(1).aprovado, false);
  assert.equal(avaliarResultadoProva(2).aprovado, true);
  assert.equal(avaliarResultadoProva(3).aprovado, true);
});

test('obterTempoEsperaRestanteMs controla corretamente a espera de 1 minuto após reprovação', () => {
  const inicio = 1_000_000;
  assert.equal(obterTempoEsperaRestanteMs(null, inicio), 0);
  assert.equal(obterTempoEsperaRestanteMs(inicio, inicio + 15_000), 45_000);
  assert.equal(obterTempoEsperaRestanteMs(inicio, inicio + ESPERA_REPROVACAO_MS), 0);
  assert.equal(obterTempoEsperaRestanteMs(inicio, inicio + ESPERA_REPROVACAO_MS + 5000), 0);
});
