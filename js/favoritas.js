function normalizarModo(modo) {
  return modo === 'dev' ? 'dev' : 'normal';
}

export function ehFavorita(favoritas, fraseId, modo) {
  if (!Array.isArray(favoritas) || typeof fraseId !== 'string' || !fraseId.trim()) {
    return false;
  }
  const modoLimpo = normalizarModo(modo);
  return favoritas.some((item) => item.fraseId === fraseId && item.modo === modoLimpo);
}

export function removerFavorita(favoritas, fraseId, modo) {
  if (!Array.isArray(favoritas)) return [];
  const modoLimpo = normalizarModo(modo);
  return favoritas.filter((item) => !(item.fraseId === fraseId && item.modo === modoLimpo));
}

export function alternarFavorita(
  favoritas,
  fraseId,
  modo,
  agoraIso = new Date().toISOString()
) {
  const lista = Array.isArray(favoritas) ? favoritas : [];
  const modoLimpo = normalizarModo(modo);

  if (typeof fraseId !== 'string' || !fraseId.trim()) {
    return { favoritas: [...lista], adicionada: false };
  }

  if (ehFavorita(lista, fraseId, modoLimpo)) {
    return {
      favoritas: removerFavorita(lista, fraseId, modoLimpo),
      adicionada: false,
    };
  }

  return {
    favoritas: [
      {
        fraseId: fraseId.trim(),
        modo: modoLimpo,
        favoritadaEm: agoraIso,
      },
      ...lista,
    ],
    adicionada: true,
  };
}

export function listarFavoritasOrdenadas(favoritas) {
  if (!Array.isArray(favoritas)) return [];
  return [...favoritas].sort((a, b) => {
    const tempoA = a?.favoritadaEm ? Date.parse(a.favoritadaEm) : 0;
    const tempoB = b?.favoritadaEm ? Date.parse(b.favoritadaEm) : 0;
    const validoA = Number.isFinite(tempoA) ? tempoA : 0;
    const validoB = Number.isFinite(tempoB) ? tempoB : 0;
    return validoB - validoA;
  });
}
