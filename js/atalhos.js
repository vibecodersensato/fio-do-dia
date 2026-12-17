const TAGS_EDITAVEIS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function elementoEhEditavel(alvo) {
  if (!alvo || typeof alvo !== 'object') return false;
  if (typeof alvo.tagName === 'string' && TAGS_EDITAVEIS.has(alvo.tagName.toUpperCase())) {
    return true;
  }
  return Boolean(alvo.isContentEditable);
}

export function interpretarAtalhoDev(evento, contexto) {
  if (!evento || !contexto) return null;
  if (contexto.modo !== 'dev') return null;
  if (contexto.tela !== 'leitura') return null;
  if (!contexto.aberturaEncerrada) return null;
  if (evento.ctrlKey || evento.altKey || evento.metaKey) return null;
  if (elementoEhEditavel(evento.target)) return null;

  const tecla = typeof evento.key === 'string' ? evento.key.trim().toLowerCase() : '';

  if (tecla === 'n') return 'proximo';
  if (tecla === 'f') return 'favoritar';
  if (tecla === 's') return 'compartilhar';

  return null;
}
