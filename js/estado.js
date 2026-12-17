export const VERSAO_ESQUEMA = 1;
export const CHAVE_STORAGE = 'fio_do_dia_estado';

function criarBaralhoVazio() {
  return {
    ordemIds: [],
    indiceAtual: 0,
    ultimaFraseCicloAnterior: null,
  };
}

export function criarEstadoInicial() {
  return {
    versaoEsquema: VERSAO_ESQUEMA,
    modoAtual: 'normal',
    devDesbloqueado: false,
    formatoDev: 'commit',
    ultimaFalhaProvaEm: null,
    ultimosDesafiosIds: [],
    baralhoNormal: criarBaralhoVazio(),
    baralhoDev: criarBaralhoVazio(),
    sequencia: {
      atual: 0,
      maior: 0,
      dataUltimaVisita: null,
    },
    favoritas: [],
  };
}

function normalizarBaralho(valor) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    return criarBaralhoVazio();
  }
  const ordemIds = Array.isArray(valor.ordemIds)
    ? valor.ordemIds.filter((id) => typeof id === 'string' && id.trim().length > 0)
    : [];
  const indiceBruto = Number.isInteger(valor.indiceAtual) ? valor.indiceAtual : 0;
  const indiceAtual =
    ordemIds.length > 0 ? Math.min(Math.max(0, indiceBruto), ordemIds.length - 1) : 0;
  const ultimaFraseCicloAnterior =
    typeof valor.ultimaFraseCicloAnterior === 'string' && valor.ultimaFraseCicloAnterior.trim()
      ? valor.ultimaFraseCicloAnterior.trim()
      : null;

  return { ordemIds, indiceAtual, ultimaFraseCicloAnterior };
}

function normalizarSequencia(valor) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    return { atual: 0, maior: 0, dataUltimaVisita: null };
  }
  const atual = Number.isInteger(valor.atual) && valor.atual >= 0 ? valor.atual : 0;
  const maiorBruto = Number.isInteger(valor.maior) && valor.maior >= 0 ? valor.maior : 0;
  const maior = Math.max(maiorBruto, atual);
  const dataUltimaVisita =
    typeof valor.dataUltimaVisita === 'string' && valor.dataUltimaVisita.trim()
      ? valor.dataUltimaVisita.trim()
      : null;
  return { atual, maior, dataUltimaVisita };
}

function normalizarFavoritas(valor) {
  if (!Array.isArray(valor)) return [];
  return valor
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.fraseId === 'string' &&
        item.fraseId.trim().length > 0 &&
        (item.modo === 'normal' || item.modo === 'dev')
    )
    .map((item) => ({
      fraseId: item.fraseId.trim(),
      modo: item.modo,
      favoritadaEm: typeof item.favoritadaEm === 'string' ? item.favoritadaEm : null,
    }));
}

export function migrarEstado(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) {
    return criarEstadoInicial();
  }

  const base = criarEstadoInicial();

  return {
    versaoEsquema: VERSAO_ESQUEMA,
    modoAtual: bruto.modoAtual === 'dev' ? 'dev' : base.modoAtual,
    devDesbloqueado: Boolean(bruto.devDesbloqueado),
    formatoDev: bruto.formatoDev === 'comentario' ? 'comentario' : 'commit',
    ultimaFalhaProvaEm:
      typeof bruto.ultimaFalhaProvaEm === 'number' && Number.isFinite(bruto.ultimaFalhaProvaEm)
        ? bruto.ultimaFalhaProvaEm
        : null,
    ultimosDesafiosIds: Array.isArray(bruto.ultimosDesafiosIds)
      ? bruto.ultimosDesafiosIds.filter((id) => typeof id === 'string' && id.trim().length > 0)
      : [],
    baralhoNormal: normalizarBaralho(bruto.baralhoNormal),
    baralhoDev: normalizarBaralho(bruto.baralhoDev),
    sequencia: normalizarSequencia(bruto.sequencia),
    favoritas: normalizarFavoritas(bruto.favoritas),
  };
}

export function carregarEstado(storage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { estado: criarEstadoInicial(), armazenamentoDisponivel: false };
  }

  try {
    const texto = storage.getItem(CHAVE_STORAGE);
    if (!texto) {
      return { estado: criarEstadoInicial(), armazenamentoDisponivel: true };
    }
    const bruto = JSON.parse(texto);
    return { estado: migrarEstado(bruto), armazenamentoDisponivel: true };
  } catch {
    return { estado: criarEstadoInicial(), armazenamentoDisponivel: false };
  }
}

export function salvarEstado(storage, estado) {
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    storage.setItem(CHAVE_STORAGE, JSON.stringify(migrarEstado(estado)));
    return true;
  } catch {
    return false;
  }
}
