export function ehAmbienteTestes(hostname) {
  if (typeof hostname !== 'string') return false;
  const limpo = hostname.trim().toLowerCase();
  return limpo === 'localhost' || limpo === '127.0.0.1';
}

function resumirArquivo(nome, resultado) {
  const validos = Array.isArray(resultado?.validos) ? resultado.validos.length : 0;
  const recusadosLista = Array.isArray(resultado?.recusados) ? resultado.recusados : [];
  const erroGeral = typeof resultado?.erroGeral === 'string' && resultado.erroGeral.trim()
    ? resultado.erroGeral.trim()
    : null;

  const itensRecusados = recusadosLista.map((item) => ({
    origem: nome,
    indice: item.indice,
    id: item.id ?? null,
    motivos: Array.isArray(item.motivos) ? item.motivos : ['Item inválido.'],
  }));

  if (erroGeral) {
    itensRecusados.unshift({
      origem: nome,
      indice: null,
      id: null,
      motivos: [erroGeral],
    });
  }

  return {
    nome,
    validos,
    recusados: itensRecusados.length,
    erroGeral,
    itensRecusados,
  };
}

export function gerarRelatorioValidacao({ normal, dev, desafios }) {
  const arquivos = [
    resumirArquivo('frases-normal.json', normal),
    resumirArquivo('frases-dev.json', dev),
    resumirArquivo('desafios.json', desafios),
  ];

  const recusas = arquivos.flatMap((arq) => arq.itensRecusados);
  const totalValidos = arquivos.reduce((soma, arq) => soma + arq.validos, 0);
  const totalRecusados = recusas.length;
  const tudoValido = totalRecusados === 0 && arquivos.every((arq) => arq.validos > 0);

  const resumoTexto =
    `Ambiente de testes · ` +
    `Normal: ${arquivos[0].validos} válidas, ${arquivos[0].recusados} recusada(s) · ` +
    `Dev: ${arquivos[1].validos} válidas, ${arquivos[1].recusados} recusada(s) · ` +
    `Desafios: ${arquivos[2].validos} válidos, ${arquivos[2].recusados} recusado(s)`;

  return {
    tudoValido,
    totalValidos,
    totalRecusados,
    resumoTexto,
    arquivos,
    recusas,
  };
}
