import { formatarFioDev } from './formato-dev.js';

export function gerarTextoCompartilhamento(frase, modo = 'normal', formato = 'texto') {
  const texto = typeof frase?.texto === 'string' ? frase.texto : '';
  const autor = typeof frase?.autor === 'string' && frase.autor.trim() ? frase.autor.trim() : 'Fio do Dia';

  if (modo === 'dev' && (formato === 'commit' || formato === 'comentario')) {
    const formatado = formatarFioDev(frase, formato);
    if (formato === 'comentario') {
      return `${formatado.corpo}\n${formatado.autor}\n// thread.do.dia`;
    }
    return `${formatado.prefixo} ${formatado.corpo}\n${formatado.autor} · thread.do.dia`;
  }

  const assinatura = modo === 'dev' ? 'thread.do.dia' : 'Fio do Dia';
  return `“${texto}”\n— ${autor} · ${assinatura}`;
}

function quebrarLinhas(ctx, texto, larguraMaxima) {
  const palavras = texto.split(/\s+/).filter(Boolean);
  const linhas = [];
  let linhaAtual = '';

  for (const palavra of palavras) {
    const tentativa = linhaAtual ? `${linhaAtual} ${palavra}` : palavra;
    if (ctx.measureText(tentativa).width <= larguraMaxima || !linhaAtual) {
      linhaAtual = tentativa;
    } else {
      linhas.push(linhaAtual);
      linhaAtual = palavra;
    }
  }
  if (linhaAtual) {
    linhas.push(linhaAtual);
  }
  return linhas;
}

function desenharRetanguloArredondado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function desenharCartaoNoCanvas(canvas, frase, modo = 'normal', formatoDev = 'commit') {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new Error('Canvas indisponível.');
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contexto 2D do Canvas indisponível.');
  }

  const largura = 1080;
  const altura = 1080;
  canvas.width = largura;
  canvas.height = altura;

  const ehDev = modo === 'dev';
  const cores = ehDev
    ? {
        fundo: '#16181D',
        cartao: '#101216',
        borda: '#30363D',
        destaque: '#4ADE80',
        texto: '#E6EDF3',
        apoio: '#9BA6B2',
        seloFundo: '#14532D',
        seloTexto: '#DCFCE7',
      }
    : {
        fundo: '#FAF5E8',
        cartao: '#FFFDF7',
        borda: '#D3CBB8',
        destaque: '#1B2E4B',
        texto: '#1B2E4B',
        apoio: '#3D4E6B',
        seloFundo: '#F3EDE0',
        seloTexto: '#3D4E6B',
      };

  ctx.fillStyle = cores.fundo;
  ctx.fillRect(0, 0, largura, altura);

  const margem = 72;
  const cardX = margem;
  const cardY = margem;
  const cardW = largura - margem * 2;
  const cardH = altura - margem * 2;

  desenharRetanguloArredondado(ctx, cardX, cardY, cardW, cardH, ehDev ? 24 : 32);
  ctx.fillStyle = cores.cartao;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = cores.borda;
  ctx.stroke();

  const padX = cardX + 72;
  const larguraUtil = cardW - 144;

  // Cabeçalho do cartão
  ctx.font = ehDev ? '600 30px "Source Code Pro", monospace' : '600 34px "Crimson Pro", Georgia, serif';
  ctx.fillStyle = cores.destaque;
  ctx.fillText(ehDev ? 'thread.do.dia' : 'Fio do Dia', padX, cardY + 104);

  const categoria = frase?.categoria || 'Fio';
  ctx.font = ehDev ? '500 24px "Source Code Pro", monospace' : '600 24px "Lato", sans-serif';
  const larguraCat = ctx.measureText(categoria).width + 44;
  desenharRetanguloArredondado(ctx, cardX + cardW - 72 - larguraCat, cardY + 66, larguraCat, 52, 26);
  ctx.fillStyle = cores.seloFundo;
  ctx.fill();
  ctx.fillStyle = cores.seloTexto;
  ctx.fillText(categoria, cardX + cardW - 72 - larguraCat + 22, cardY + 100);

  // Linha divisória
  ctx.fillStyle = cores.borda;
  ctx.fillRect(padX, cardY + 144, larguraUtil, 2);

  // Corpo da frase
  let corpo = `“${frase?.texto ?? ''}”`;
  let autor = `— ${frase?.autor ?? 'Fio do Dia'}`;
  let yTexto = cardY + 320;

  if (ehDev) {
    const formatado = formatarFioDev(frase, formatoDev);
    ctx.font = '600 28px "Source Code Pro", monospace';
    ctx.fillStyle = cores.destaque;
    ctx.fillText(formatado.prefixo, padX, cardY + 250);
    corpo = formatado.corpo;
    autor = formatado.autor;
    ctx.font = '500 44px "Source Code Pro", monospace';
    yTexto = cardY + 330;
  } else {
    ctx.font = '600 58px "Crimson Pro", Georgia, serif';
    yTexto = cardY + 310;
  }

  ctx.fillStyle = cores.texto;
  const linhas = quebrarLinhas(ctx, corpo, larguraUtil);
  const alturaLinha = ehDev ? 64 : 76;

  linhas.slice(0, 7).forEach((linha, idx) => {
    ctx.fillText(linha, padX, yTexto + idx * alturaLinha);
  });

  // Autor e rodapé
  ctx.font = ehDev ? '500 28px "Source Code Pro", monospace' : '600 28px "Lato", sans-serif';
  ctx.fillStyle = cores.apoio;
  ctx.fillText(autor, padX, cardY + cardH - 130);

  ctx.font = '600 24px "Lato", sans-serif';
  ctx.fillText(
    ehDev ? 'Modo dev · sem anúncios e sem repetições' : 'Pílula diária · sem anúncios e sem repetições',
    padX,
    cardY + cardH - 72
  );
}

async function copiarParaAreaDeTransferencia(texto, deps) {
  const nav = deps.navigator;
  if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
    await nav.clipboard.writeText(texto);
    return true;
  }

  const doc = deps.document;
  if (doc && typeof doc.createElement === 'function' && doc.body) {
    const area = doc.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();
    const ok = typeof doc.execCommand === 'function' && doc.execCommand('copy');
    doc.body.removeChild(area);
    return ok;
  }

  return false;
}

export async function compartilharTexto(
  texto,
  deps = { navigator: globalThis.navigator, document: globalThis.document }
) {
  const nav = deps.navigator;
  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share({ title: 'Fio do Dia', text: texto });
      return { ok: true, metodo: 'nativo', mensagem: 'Fio compartilhado com sucesso.' };
    } catch (erro) {
      if (erro && erro.name === 'AbortError') {
        return { ok: false, metodo: 'cancelado', mensagem: 'Compartilhamento cancelado.' };
      }
    }
  }

  try {
    const copiado = await copiarParaAreaDeTransferencia(texto, deps);
    if (copiado) {
      return {
        ok: true,
        metodo: 'copia',
        mensagem: 'Texto copiado para a área de transferência.',
      };
    }
  } catch {
    // segue para retorno amigável
  }

  return {
    ok: false,
    metodo: 'indisponivel',
    mensagem: 'Não foi possível compartilhar nem copiar automaticamente neste navegador.',
  };
}

function canvasParaBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (!canvas || typeof canvas.toBlob !== 'function') {
      reject(new Error('Exportação de imagem indisponível.'));
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Falha ao gerar a imagem PNG.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export async function compartilharImagem(
  canvas,
  textoFallback,
  nomeArquivo = 'fio-do-dia.png',
  deps = {
    navigator: globalThis.navigator,
    document: globalThis.document,
    URL: globalThis.URL,
    File: globalThis.File,
  }
) {
  let blob = null;
  try {
    blob = await canvasParaBlob(canvas);
  } catch {
    const resTexto = await compartilharTexto(textoFallback, deps);
    return {
      ok: resTexto.ok,
      metodo: 'fallback-texto',
      mensagem: `Não foi possível gerar a imagem agora. ${resTexto.mensagem}`,
    };
  }

  const nav = deps.navigator;
  const FileCtor = deps.File ?? globalThis.File;

  if (
    nav &&
    typeof nav.share === 'function' &&
    typeof nav.canShare === 'function' &&
    typeof FileCtor === 'function'
  ) {
    try {
      const arquivo = new FileCtor([blob], nomeArquivo, { type: 'image/png' });
      if (nav.canShare({ files: [arquivo] })) {
        await nav.share({ title: 'Fio do Dia', files: [arquivo] });
        return { ok: true, metodo: 'nativo-imagem', mensagem: 'Imagem compartilhada com sucesso.' };
      }
    } catch (erro) {
      if (erro && erro.name === 'AbortError') {
        return { ok: false, metodo: 'cancelado', mensagem: 'Compartilhamento cancelado.' };
      }
    }
  }

  const doc = deps.document;
  const urlApi = deps.URL ?? globalThis.URL;
  if (doc && typeof doc.createElement === 'function' && urlApi && typeof urlApi.createObjectURL === 'function') {
    const urlObjeto = urlApi.createObjectURL(blob);
    const link = doc.createElement('a');
    link.href = urlObjeto;
    link.download = nomeArquivo;
    doc.body?.appendChild(link);
    link.click();
    doc.body?.removeChild(link);
    if (typeof urlApi.revokeObjectURL === 'function') {
      urlApi.revokeObjectURL(urlObjeto);
    }
    return {
      ok: true,
      metodo: 'download-png',
      mensagem: 'Imagem PNG baixada para você enviar onde preferir.',
    };
  }

  const resTexto = await compartilharTexto(textoFallback, deps);
  return {
    ok: resTexto.ok,
    metodo: 'fallback-texto',
    mensagem: `Compartilhamento de imagem indisponível neste navegador. ${resTexto.mensagem}`,
  };
}
