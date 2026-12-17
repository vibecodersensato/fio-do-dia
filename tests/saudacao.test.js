import test from 'node:test';
import assert from 'node:assert/strict';
import { obterSaudacao } from '../js/saudacao.js';

function horaLocal(hora, minuto = 0) {
  return new Date(2026, 2, 15, hora, minuto, 0);
}

test('obterSaudacao retorna as 4 faixas corretas no modo normal', () => {
  assert.equal(obterSaudacao(horaLocal(5, 0), 'normal').periodo, 'manha');
  assert.equal(obterSaudacao(horaLocal(11, 59), 'normal').titulo, 'Bom dia');

  assert.equal(obterSaudacao(horaLocal(12, 0), 'normal').periodo, 'tarde');
  assert.equal(obterSaudacao(horaLocal(17, 59), 'normal').titulo, 'Boa tarde');

  assert.equal(obterSaudacao(horaLocal(18, 0), 'normal').periodo, 'noite');
  assert.equal(obterSaudacao(horaLocal(23, 59), 'normal').titulo, 'Boa noite');

  assert.equal(obterSaudacao(horaLocal(0, 0), 'normal').periodo, 'madrugada');
  assert.equal(obterSaudacao(horaLocal(4, 59), 'normal').titulo, 'Boa madrugada');
});

test('obterSaudacao na madrugada do modo dev avisa que detectou um dev acordado', () => {
  const madrugadaDev = obterSaudacao(horaLocal(2, 30), 'dev');
  assert.equal(madrugadaDev.periodo, 'madrugada');
  assert.match(madrugadaDev.titulo, /dev acordado/i);
});
