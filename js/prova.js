export const DESAFIOS_POR_PROVA = 3;
export const ACERTOS_MINIMOS = 2;
export const ESPERA_REPROVACAO_MS = 60_000;

function embaralharLista(itens, rng = Math.random) {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function obterTempoEsperaRestanteMs(ultimaFalhaProvaEm, agoraMs = Date.now()) {
  if (typeof ultimaFalhaProvaEm !== 'number' || !Number.isFinite(ultimaFalhaProvaEm)) {
    return 0;
  }
  const decorrido = agoraMs - ultimaFalhaProvaEm;
  if (decorrido < 0) return ESPERA_REPROVACAO_MS;
  return Math.max(0, ESPERA_REPROVACAO_MS - decorrido);
}

export function sortearDesafios(desafiosValidos, idsEvitar = [], rng = Math.random) {
  if (!Array.isArray(desafiosValidos) || desafiosValidos.length < DESAFIOS_POR_PROVA) {
    return {
      ok: false,
      desafios: [],
      motivo: 'A prova de identidade está temporariamente indisponível por falta de desafios válidos.',
    };
  }

  const conjuntoEvitar = new Set(Array.isArray(idsEvitar) ? idsEvitar : []);
  const preferidos = desafiosValidos.filter((d) => !conjuntoEvitar.has(d.id));
  const reserva = desafiosValidos.filter((d) => conjuntoEvitar.has(d.id));

  const selecionados = embaralharLista(preferidos, rng).slice(0, DESAFIOS_POR_PROVA);

  if (selecionados.length < DESAFIOS_POR_PROVA) {
    const faltantes = DESAFIOS_POR_PROVA - selecionados.length;
    selecionados.push(...embaralharLista(reserva, rng).slice(0, faltantes));
  }

  return {
    ok: true,
    desafios: selecionados,
    motivo: null,
  };
}

export function avaliarResposta(desafio, alternativaEscolhida) {
  const escolhida =
    typeof alternativaEscolhida === 'string' ? alternativaEscolhida.trim().toUpperCase() : '';
  const respostaCerta =
    typeof desafio?.respostaCerta === 'string' ? desafio.respostaCerta.trim().toUpperCase() : '';

  return {
    acertou: escolhida.length > 0 && escolhida === respostaCerta,
    respostaCerta,
    explicacao: desafio?.explicacao ?? '',
  };
}

export function avaliarResultadoProva(acertos, total = DESAFIOS_POR_PROVA) {
  const acertosSeguros = Number.isInteger(acertos) && acertos >= 0 ? acertos : 0;
  return {
    aprovado: acertosSeguros >= ACERTOS_MINIMOS,
    acertos: acertosSeguros,
    total,
  };
}
