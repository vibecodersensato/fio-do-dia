import test from 'node:test';
import assert from 'node:assert/strict';
import { formatarFioDev, normalizarFormatoDev } from '../js/formato-dev.js';

const fraseExemplo = {
  id: 'dev-001',
  texto: 'Commit pequeno é carta de carinho para o histórico.',
  autor: 'Fio do Dia',
  categoria: 'Git',
};

test('formatarFioDev gera mensagem de commit por padrão preservando texto e autoria', () => {
  const formatado = formatarFioDev(fraseExemplo);
  assert.equal(formatado.formato, 'commit');
  assert.equal(formatado.prefixo, 'git commit -m');
  assert.equal(formatado.corpo, `"${fraseExemplo.texto}"`);
  assert.equal(formatado.autor, '— Fio do Dia');
});

test('formatarFioDev gera comentário de código quando selecionado', () => {
  const formatado = formatarFioDev(fraseExemplo, 'comentario');
  assert.equal(formatado.formato, 'comentario');
  assert.equal(formatado.prefixo, '// thread.do.dia');
  assert.equal(formatado.corpo, `// ${fraseExemplo.texto}`);
  assert.equal(formatado.autor, '// — Fio do Dia');
});

test('normalizarFormatoDev volta para commit diante de valor desconhecido', () => {
  assert.equal(normalizarFormatoDev('comentario'), 'comentario');
  assert.equal(normalizarFormatoDev('outro'), 'commit');
});
