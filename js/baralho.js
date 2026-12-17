export function embaralharIds(ids, ultimoIdCicloAnterior = null, rng = Math.random) {
  const lista = Array.from(new Set(ids));

  for (let i = lista.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }

  if (lista.length > 1 && ultimoIdCicloAnterior && lista[0] === ultimoIdCicloAnterior) {
    const indiceTroca = 1 + Math.floor(rng() * (lista.length - 1));
    [lista[0], lista[indiceTroca]] = [lista[indiceTroca], lista[0]];
  }

  return lista;
}

export function criarBaralho(idsValidos, ultimoIdCicloAnterior = null, rng = Math.random) {
  return {
    ordemIds: embaralharIds(idsValidos, ultimoIdCicloAnterior, rng),
    indiceAtual: 0,
    ultimaFraseCicloAnterior: ultimoIdCicloAnterior ?? null,
  };
}

export function sincronizarBaralho(baralho, idsValidos, rng = Math.random) {
  const ultimoAnterior = baralho?.ultimaFraseCicloAnterior ?? null;

  if (!Array.isArray(idsValidos) || idsValidos.length === 0) {
    return {
      ordemIds: [],
      indiceAtual: 0,
      ultimaFraseCicloAnterior: ultimoAnterior,
    };
  }

  if (!baralho || !Array.isArray(baralho.ordemIds) || baralho.ordemIds.length === 0) {
    return criarBaralho(idsValidos, ultimoAnterior, rng);
  }

  const conjuntoValidos = new Set(idsValidos);
  const indiceOriginal = Math.min(
    Math.max(0, Number.isInteger(baralho.indiceAtual) ? baralho.indiceAtual : 0),
    baralho.ordemIds.length - 1
  );

  const vistasMantidas = [];
  const restantesMantidas = [];
  const jaIncluidos = new Set();

  baralho.ordemIds.forEach((id, pos) => {
    if (!conjuntoValidos.has(id) || jaIncluidos.has(id)) return;
    jaIncluidos.add(id);
    if (pos <= indiceOriginal) {
      vistasMantidas.push(id);
    } else {
      restantesMantidas.push(id);
    }
  });

  const novosIds = idsValidos.filter((id) => !jaIncluidos.has(id));
  const restantesFinais =
    novosIds.length > 0
      ? embaralharIds([...restantesMantidas, ...novosIds], null, rng)
      : restantesMantidas;

  if (vistasMantidas.length === 0 && restantesFinais.length === 0) {
    return criarBaralho(idsValidos, ultimoAnterior, rng);
  }

  if (vistasMantidas.length === 0) {
    return {
      ordemIds: restantesFinais,
      indiceAtual: 0,
      ultimaFraseCicloAnterior: ultimoAnterior,
    };
  }

  return {
    ordemIds: [...vistasMantidas, ...restantesFinais],
    indiceAtual: vistasMantidas.length - 1,
    ultimaFraseCicloAnterior: ultimoAnterior,
  };
}

export function obterIdAtual(baralho) {
  if (!baralho || !Array.isArray(baralho.ordemIds) || baralho.ordemIds.length === 0) {
    return null;
  }
  const indice = Math.min(Math.max(0, baralho.indiceAtual ?? 0), baralho.ordemIds.length - 1);
  return baralho.ordemIds[indice] ?? null;
}

export function obterProgresso(baralho) {
  const total = Array.isArray(baralho?.ordemIds) ? baralho.ordemIds.length : 0;
  if (total === 0) {
    return { vistas: 0, restantes: 0, total: 0 };
  }
  const indice = Math.min(Math.max(0, baralho.indiceAtual ?? 0), total - 1);
  const vistas = indice + 1;
  return {
    vistas,
    restantes: total - vistas,
    total,
  };
}

export function avancarBaralho(baralho) {
  if (!baralho || !Array.isArray(baralho.ordemIds) || baralho.ordemIds.length === 0) {
    return { baralho, cicloConcluido: false };
  }

  if (baralho.indiceAtual < baralho.ordemIds.length - 1) {
    return {
      baralho: {
        ...baralho,
        indiceAtual: baralho.indiceAtual + 1,
      },
      cicloConcluido: false,
    };
  }

  return {
    baralho,
    cicloConcluido: true,
  };
}

export function reiniciarCiclo(baralho, idsValidos, rng = Math.random) {
  const ultimoId = obterIdAtual(baralho) ?? baralho?.ultimaFraseCicloAnterior ?? null;
  return criarBaralho(idsValidos, ultimoId, rng);
}
