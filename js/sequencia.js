export const NIVEIS_DEV = Object.freeze([
  { nome: 'Estagiário', minimo: 1, proximoMinimo: 7 },
  { nome: 'Júnior', minimo: 7, proximoMinimo: 30 },
  { nome: 'Pleno', minimo: 30, proximoMinimo: 90 },
  { nome: 'Sênior', minimo: 90, proximoMinimo: 180 },
  { nome: 'Tech Lead', minimo: 180, proximoMinimo: null },
]);

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export function obterDataLocalIso(data = new Date()) {
  const valida = data instanceof Date && !Number.isNaN(data.getTime()) ? data : new Date();
  const ano = valida.getFullYear();
  const mes = String(valida.getMonth() + 1).padStart(2, '0');
  const dia = String(valida.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function isoParaUtcMs(dataIso) {
  if (typeof dataIso !== 'string') return null;
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dataIso.trim());
  if (!partes) return null;
  const ano = Number(partes[1]);
  const mes = Number(partes[2]) - 1;
  const dia = Number(partes[3]);
  return Date.UTC(ano, mes, dia);
}

export function calcularDiferencaDias(dataAnteriorIso, dataAtualIso) {
  const anteriorMs = isoParaUtcMs(dataAnteriorIso);
  const atualMs = isoParaUtcMs(dataAtualIso);
  if (anteriorMs === null || atualMs === null) return null;
  return Math.round((atualMs - anteriorMs) / MS_POR_DIA);
}

export function registrarVisitaDiaria(sequenciaAtual, data = new Date()) {
  const hoje = obterDataLocalIso(data);
  const atualAnterior = Number.isInteger(sequenciaAtual?.atual) && sequenciaAtual.atual >= 0
    ? sequenciaAtual.atual
    : 0;
  const maiorAnterior = Number.isInteger(sequenciaAtual?.maior) && sequenciaAtual.maior >= 0
    ? sequenciaAtual.maior
    : 0;
  const ultimaData = sequenciaAtual?.dataUltimaVisita ?? null;

  if (!ultimaData) {
    return {
      atual: 1,
      maior: Math.max(maiorAnterior, 1),
      dataUltimaVisita: hoje,
    };
  }

  const diff = calcularDiferencaDias(ultimaData, hoje);

  if (diff === 0) {
    const atual = Math.max(1, atualAnterior);
    return {
      atual,
      maior: Math.max(maiorAnterior, atual),
      dataUltimaVisita: hoje,
    };
  }

  if (diff === 1) {
    const proximo = Math.max(1, atualAnterior) + 1;
    return {
      atual: proximo,
      maior: Math.max(maiorAnterior, proximo),
      dataUltimaVisita: hoje,
    };
  }

  if (diff !== null && diff < 0) {
    const atual = Math.max(1, atualAnterior);
    return {
      atual,
      maior: Math.max(maiorAnterior, atual),
      dataUltimaVisita: ultimaData,
    };
  }

  return {
    atual: 1,
    maior: Math.max(maiorAnterior, 1),
    dataUltimaVisita: hoje,
  };
}

export function obterNivelDev(maiorSequencia) {
  const valor = Number.isFinite(maiorSequencia) ? Math.max(1, Math.floor(maiorSequencia)) : 1;
  let nivel = NIVEIS_DEV[0];
  for (const faixa of NIVEIS_DEV) {
    if (valor >= faixa.minimo) {
      nivel = faixa;
    }
  }
  return nivel;
}
