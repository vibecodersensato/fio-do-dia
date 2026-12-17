export const LIMITE_TEXTO_FRASE = 200;

export const RESPOSTAS_VALIDAS = Object.freeze(['A', 'B', 'C', 'D']);

export const FRASE_RESERVA = Object.freeze({
  id: 'reserva-001',
  texto: 'Mesmo quando o fio se solta, sempre há um novo começo à espera de um clique.',
  autor: 'Fio do Dia',
  categoria: 'Recomeço',
  reserva: true,
});

function textoNaoVazio(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function objetoSimples(valor) {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function validarFrases(entrada) {
  if (!Array.isArray(entrada)) {
    return {
      validos: [],
      recusados: [],
      erroGeral: 'O arquivo de frases precisa conter uma lista.',
    };
  }

  const validos = [];
  const recusados = [];
  const idsVistos = new Set();

  entrada.forEach((item, indice) => {
    const motivos = [];

    if (!objetoSimples(item)) {
      recusados.push({
        indice,
        id: null,
        motivos: ['Item não é um objeto válido.'],
      });
      return;
    }

    const id = textoNaoVazio(item.id) ? item.id.trim() : '';
    const texto = textoNaoVazio(item.texto) ? item.texto.trim() : '';
    const autor = textoNaoVazio(item.autor) ? item.autor.trim() : '';
    const categoria = textoNaoVazio(item.categoria) ? item.categoria.trim() : '';

    if (!id) motivos.push('Campo obrigatório ausente ou vazio: id.');
    if (!texto) motivos.push('Campo obrigatório ausente ou vazio: texto.');
    if (!autor) motivos.push('Campo obrigatório ausente ou vazio: autor.');
    if (!categoria) motivos.push('Campo obrigatório ausente ou vazio: categoria.');

    if (texto && texto.length > LIMITE_TEXTO_FRASE) {
      motivos.push(`Texto excede o limite de ${LIMITE_TEXTO_FRASE} caracteres (${texto.length}).`);
    }

    if (id && idsVistos.has(id)) {
      motivos.push(`Identificador duplicado: ${id}.`);
    }

    if (motivos.length > 0) {
      recusados.push({
        indice,
        id: id || null,
        motivos,
      });
      return;
    }

    idsVistos.add(id);
    validos.push({ id, texto, autor, categoria });
  });

  return { validos, recusados, erroGeral: null };
}

export function validarDesafios(entrada) {
  if (!Array.isArray(entrada)) {
    return {
      validos: [],
      recusados: [],
      erroGeral: 'O arquivo de desafios precisa conter uma lista.',
    };
  }

  const validos = [];
  const recusados = [];
  const idsVistos = new Set();

  entrada.forEach((item, indice) => {
    const motivos = [];

    if (!objetoSimples(item)) {
      recusados.push({
        indice,
        id: null,
        motivos: ['Item não é um objeto válido.'],
      });
      return;
    }

    const id = textoNaoVazio(item.id) ? item.id.trim() : '';
    const pergunta = textoNaoVazio(item.pergunta) ? item.pergunta.trim() : '';
    const explicacao = textoNaoVazio(item.explicacao) ? item.explicacao.trim() : '';
    const respostaCerta = textoNaoVazio(item.respostaCerta)
      ? item.respostaCerta.trim().toUpperCase()
      : '';

    if (!id) motivos.push('Campo obrigatório ausente ou vazio: id.');
    if (!pergunta) motivos.push('Campo obrigatório ausente ou vazio: pergunta.');
    if (!explicacao) motivos.push('Campo obrigatório ausente ou vazio: explicacao.');

    let alternativas = [];
    if (!Array.isArray(item.alternativas) || item.alternativas.length !== 4) {
      motivos.push('O desafio deve ter exatamente 4 alternativas.');
    } else {
      const alternativasLimpas = item.alternativas.map((alt) =>
        textoNaoVazio(alt) ? alt.trim() : ''
      );
      if (alternativasLimpas.some((alt) => !alt)) {
        motivos.push('Todas as 4 alternativas devem ser textos não vazios.');
      } else {
        alternativas = alternativasLimpas;
      }
    }

    if (!RESPOSTAS_VALIDAS.includes(respostaCerta)) {
      motivos.push('Gabarito inválido: respostaCerta deve ser A, B, C ou D.');
    }

    if (id && idsVistos.has(id)) {
      motivos.push(`Identificador duplicado: ${id}.`);
    }

    if (motivos.length > 0) {
      recusados.push({
        indice,
        id: id || null,
        motivos,
      });
      return;
    }

    idsVistos.add(id);
    validos.push({ id, pergunta, alternativas, respostaCerta, explicacao });
  });

  return { validos, recusados, erroGeral: null };
}
