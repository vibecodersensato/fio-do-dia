import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FRASE_RESERVA,
  LIMITE_TEXTO_FRASE,
  validarFrases,
  validarDesafios,
} from '../js/validador.js';

test('validarFrases aceita frases válidas e ignora apenas itens inválidos', () => {
  const texto200 = 'a'.repeat(LIMITE_TEXTO_FRASE);
  const texto201 = 'a'.repeat(LIMITE_TEXTO_FRASE + 1);

  const entrada = [
    { id: 'f-1', texto: texto200, autor: 'Fio do Dia', categoria: 'Começo' },
    { id: 'f-2', texto: texto201, autor: 'Fio do Dia', categoria: 'Começo' },
    { id: 'f-1', texto: 'ID duplicado', autor: 'Fio do Dia', categoria: 'Começo' },
    { id: 'f-3', texto: '', autor: 'Fio do Dia', categoria: 'Começo' },
    { id: 'f-4', texto: 'Sem autor', autor: '   ', categoria: 'Começo' },
    { id: 'f-5', texto: 'Sem categoria', autor: 'Fio do Dia' },
    null,
    { id: 'f-6', texto: 'Segunda frase válida.', autor: 'Fio do Dia', categoria: 'Leveza' },
  ];

  const resultado = validarFrases(entrada);

  assert.equal(resultado.erroGeral, null);
  assert.equal(resultado.validos.length, 2);
  assert.deepEqual(
    resultado.validos.map((f) => f.id),
    ['f-1', 'f-6']
  );
  assert.equal(resultado.recusados.length, 6);
});

test('validarFrases trata entrada que não é lista e mantém frase de reserva íntegra', () => {
  const resultado = validarFrases({ invalido: true });
  assert.equal(resultado.validos.length, 0);
  assert.ok(resultado.erroGeral);

  const reservaValidada = validarFrases([FRASE_RESERVA]);
  assert.equal(reservaValidada.validos.length, 1);
  assert.equal(reservaValidada.recusados.length, 0);
});

test('validarDesafios aceita desafios válidos e recusa gabarito, alternativas ou IDs inválidos', () => {
  const entrada = [
    {
      id: 'q-1',
      pergunta: 'Qual método filtra itens?',
      alternativas: ['A) map', 'B) filter', 'C) reduce', 'D) push'],
      respostaCerta: 'B',
      explicacao: 'filter retorna apenas itens aprovados.',
    },
    {
      id: 'q-1',
      pergunta: 'ID repetido?',
      alternativas: ['A) 1', 'B) 2', 'C) 3', 'D) 4'],
      respostaCerta: 'A',
      explicacao: 'Duplicado.',
    },
    {
      id: 'q-2',
      pergunta: 'Poucas alternativas?',
      alternativas: ['A) 1', 'B) 2'],
      respostaCerta: 'A',
      explicacao: 'Faltam opções.',
    },
    {
      id: 'q-3',
      pergunta: 'Gabarito inválido?',
      alternativas: ['A) 1', 'B) 2', 'C) 3', 'D) 4'],
      respostaCerta: 'E',
      explicacao: 'Só aceita A, B, C ou D.',
    },
    {
      id: 'q-4',
      pergunta: 'Sem explicação?',
      alternativas: ['A) 1', 'B) 2', 'C) 3', 'D) 4'],
      respostaCerta: 'C',
      explicacao: '   ',
    },
  ];

  const resultado = validarDesafios(entrada);
  assert.equal(resultado.erroGeral, null);
  assert.equal(resultado.validos.length, 1);
  assert.equal(resultado.validos[0].id, 'q-1');
  assert.equal(resultado.recusados.length, 4);
});

test('acervos JSON reais têm 365 frases normais, 365 frases dev e 30 desafios sem recusas', () => {
  const normal = JSON.parse(
    readFileSync(new URL('../data/frases-normal.json', import.meta.url), 'utf8')
  );
  const dev = JSON.parse(
    readFileSync(new URL('../data/frases-dev.json', import.meta.url), 'utf8')
  );
  const desafios = JSON.parse(
    readFileSync(new URL('../data/desafios.json', import.meta.url), 'utf8')
  );

  const resNormal = validarFrases(normal);
  const resDev = validarFrases(dev);
  const resDesafios = validarDesafios(desafios);

  assert.equal(resNormal.erroGeral, null);
  assert.equal(resNormal.validos.length, 365);
  assert.equal(resNormal.recusados.length, 0);

  assert.equal(resDev.erroGeral, null);
  assert.equal(resDev.validos.length, 365);
  assert.equal(resDev.recusados.length, 0);

  assert.equal(resDesafios.erroGeral, null);
  assert.equal(resDesafios.validos.length, 30);
  assert.equal(resDesafios.recusados.length, 0);
});
