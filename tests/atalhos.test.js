import test from 'node:test';
import assert from 'node:assert/strict';
import { interpretarAtalhoDev } from '../js/atalhos.js';

const contextoDevAtivo = {
  modo: 'dev',
  tela: 'leitura',
  aberturaEncerrada: true,
};

test('interpretarAtalhoDev reconhece N, F e S durante leitura no modo dev', () => {
  assert.equal(interpretarAtalhoDev({ key: 'n' }, contextoDevAtivo), 'proximo');
  assert.equal(interpretarAtalhoDev({ key: 'N' }, contextoDevAtivo), 'proximo');
  assert.equal(interpretarAtalhoDev({ key: 'f' }, contextoDevAtivo), 'favoritar');
  assert.equal(interpretarAtalhoDev({ key: 'S' }, contextoDevAtivo), 'compartilhar');
});

test('interpretarAtalhoDev ignora teclas fora do modo dev, na prova, na abertura ou em inputs', () => {
  assert.equal(
    interpretarAtalhoDev({ key: 'n' }, { ...contextoDevAtivo, modo: 'normal' }),
    null
  );
  assert.equal(
    interpretarAtalhoDev({ key: 'f' }, { ...contextoDevAtivo, tela: 'prova' }),
    null
  );
  assert.equal(
    interpretarAtalhoDev({ key: 's' }, { ...contextoDevAtivo, aberturaEncerrada: false }),
    null
  );
  assert.equal(
    interpretarAtalhoDev({ key: 'n', ctrlKey: true }, contextoDevAtivo),
    null
  );
  assert.equal(
    interpretarAtalhoDev({ key: 'f', target: { tagName: 'INPUT' } }, contextoDevAtivo),
    null
  );
});
