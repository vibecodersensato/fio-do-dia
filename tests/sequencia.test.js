import test from 'node:test';
import assert from 'node:assert/strict';
import {
  obterDataLocalIso,
  calcularDiferencaDias,
  registrarVisitaDiaria,
  obterNivelDev,
} from '../js/sequencia.js';

function dia(ano, mes, diaMes) {
  return new Date(ano, mes - 1, diaMes, 10, 0, 0);
}

test('registrarVisitaDiaria incrementa em dias seguidos, não duplica no mesmo dia e volta a 1 ao pular dia', () => {
  let seq = { atual: 0, maior: 0, dataUltimaVisita: null };

  seq = registrarVisitaDiaria(seq, dia(2026, 3, 10));
  assert.deepEqual(seq, { atual: 1, maior: 1, dataUltimaVisita: '2026-03-10' });

  // Mesmo dia não incrementa
  seq = registrarVisitaDiaria(seq, dia(2026, 3, 10));
  assert.deepEqual(seq, { atual: 1, maior: 1, dataUltimaVisita: '2026-03-10' });

  // Dias consecutivos 11 e 12
  seq = registrarVisitaDiaria(seq, dia(2026, 3, 11));
  assert.deepEqual(seq, { atual: 2, maior: 2, dataUltimaVisita: '2026-03-11' });

  seq = registrarVisitaDiaria(seq, dia(2026, 3, 12));
  assert.deepEqual(seq, { atual: 3, maior: 3, dataUltimaVisita: '2026-03-12' });

  // Pulou dia 13 e abriu dia 14 -> atual volta a 1, maior mantida em 3
  seq = registrarVisitaDiaria(seq, dia(2026, 3, 14));
  assert.deepEqual(seq, { atual: 1, maior: 3, dataUltimaVisita: '2026-03-14' });
});

test('obterDataLocalIso e calcularDiferencaDias lidam corretamente com virada de mês e ano', () => {
  assert.equal(obterDataLocalIso(dia(2026, 12, 31)), '2026-12-31');
  assert.equal(calcularDiferencaDias('2026-12-31', '2027-01-01'), 1);
  assert.equal(calcularDiferencaDias('2026-02-28', '2026-03-01'), 1);
});

test('obterNivelDev calcula todas as 5 faixas pela maior sequência', () => {
  assert.equal(obterNivelDev(1).nome, 'Estagiário');
  assert.equal(obterNivelDev(6).nome, 'Estagiário');
  assert.equal(obterNivelDev(7).nome, 'Júnior');
  assert.equal(obterNivelDev(29).nome, 'Júnior');
  assert.equal(obterNivelDev(30).nome, 'Pleno');
  assert.equal(obterNivelDev(45).nome, 'Pleno');
  assert.equal(obterNivelDev(89).nome, 'Pleno');
  assert.equal(obterNivelDev(90).nome, 'Sênior');
  assert.equal(obterNivelDev(179).nome, 'Sênior');
  assert.equal(obterNivelDev(180).nome, 'Tech Lead');
  assert.equal(obterNivelDev(365).nome, 'Tech Lead');
});
