export const FORMATOS_DEV = Object.freeze(['commit', 'comentario']);

export function normalizarFormatoDev(formato) {
  return formato === 'comentario' ? 'comentario' : 'commit';
}

export function formatarFioDev(frase, formato = 'commit') {
  const formatoLimpo = normalizarFormatoDev(formato);
  const texto = typeof frase?.texto === 'string' ? frase.texto : '';
  const autor = typeof frase?.autor === 'string' && frase.autor.trim() ? frase.autor.trim() : 'Fio do Dia';

  if (formatoLimpo === 'comentario') {
    return {
      formato: 'comentario',
      prefixo: '// thread.do.dia',
      corpo: `// ${texto}`,
      autor: `// — ${autor}`,
    };
  }

  return {
    formato: 'commit',
    prefixo: 'git commit -m',
    corpo: `"${texto}"`,
    autor: `— ${autor}`,
  };
}
