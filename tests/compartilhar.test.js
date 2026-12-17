import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gerarTextoCompartilhamento,
  compartilharTexto,
  compartilharImagem,
} from '../js/compartilhar.js';

const frase = {
  id: 'dev-001',
  texto: 'Rollback testado garante uma noite bem dormida.',
  autor: 'Fio do Dia',
  categoria: 'Deploy',
};

test('gerarTextoCompartilhamento formata texto normal, comentário de código e mensagem de commit', () => {
  const normal = gerarTextoCompartilhamento(frase, 'normal', 'texto');
  assert.match(normal, /Fio do Dia/);

  const commit = gerarTextoCompartilhamento(frase, 'dev', 'commit');
  assert.match(commit, /git commit -m/);
  assert.match(commit, /thread\.do\.dia/);

  const comentario = gerarTextoCompartilhamento(frase, 'dev', 'comentario');
  assert.match(comentario, /^\/\/ Rollback/);
  assert.match(comentario, /\/\/ thread\.do\.dia/);
});

test('compartilharTexto usa clipboard como fallback quando Web Share não está disponível', async () => {
  let textoCopiado = '';
  const resultado = await compartilharTexto('Olá fio', {
    navigator: {
      clipboard: {
        async writeText(valor) {
          textoCopiado = valor;
        },
      },
    },
    document: null,
  });

  assert.equal(resultado.ok, true);
  assert.equal(resultado.metodo, 'copia');
  assert.equal(textoCopiado, 'Olá fio');
});

test('compartilharImagem faz fallback para texto quando a geração da imagem falha', async () => {
  let textoCopiado = '';
  const canvasQuebrado = {
    toBlob(cb) {
      cb(null);
    },
  };

  const resultado = await compartilharImagem(canvasQuebrado, 'Texto de reserva', 'fio.png', {
    navigator: {
      clipboard: {
        async writeText(valor) {
          textoCopiado = valor;
        },
      },
    },
    document: null,
  });

  assert.equal(resultado.ok, true);
  assert.equal(resultado.metodo, 'fallback-texto');
  assert.equal(textoCopiado, 'Texto de reserva');
});
