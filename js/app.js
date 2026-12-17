import { FRASE_RESERVA, validarFrases } from './validador.js';
import {
  sincronizarBaralho,
  obterIdAtual,
  obterProgresso,
  avancarBaralho,
  reiniciarCiclo,
} from './baralho.js';
import { obterSaudacao } from './saudacao.js';
import { carregarEstado, salvarEstado } from './estado.js';

const DURACAO_ABERTURA_MS = 4000;

const elementos = {
  secaoAbertura: document.getElementById('secao-abertura'),
  cartaoAbertura: document.getElementById('cartao-abertura'),
  iconePeriodo: document.getElementById('icone-periodo'),
  contadorAbertura: document.getElementById('contador-abertura'),
  saudacaoTitulo: document.getElementById('saudacao-titulo'),
  saudacaoSubtitulo: document.getElementById('saudacao-subtitulo'),
  btnPularAbertura: document.getElementById('btn-pular-abertura'),
  secaoLeitura: document.getElementById('secao-leitura'),
  avisoReserva: document.getElementById('aviso-reserva'),
  avisoArmazenamento: document.getElementById('aviso-armazenamento'),
  painelFimCiclo: document.getElementById('painel-fim-ciclo'),
  btnNovoCiclo: document.getElementById('btn-novo-ciclo'),
  fioContagem: document.getElementById('fio-contagem'),
  fioCategoriaTexto: document.getElementById('fio-categoria-texto'),
  fioTexto: document.getElementById('fio-texto'),
  fioAutor: document.getElementById('fio-autor'),
  btnProximoFio: document.getElementById('btn-proximo-fio'),
  textoSeloBaralho: document.getElementById('texto-selo-baralho'),
};

let estadoApp = null;
let mapaFrases = new Map();
let idsValidos = [];
let usandoReserva = false;
let aberturaEncerrada = false;
let timerAbertura = null;
let intervaloContagem = null;

function obterStorageSeguro() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function atualizarAbertura() {
  const saudacao = obterSaudacao(new Date(), 'normal');
  elementos.saudacaoTitulo.textContent = saudacao.titulo;
  elementos.saudacaoSubtitulo.textContent = saudacao.subtitulo;
  elementos.iconePeriodo.textContent =
    saudacao.periodo === 'manha' || saudacao.periodo === 'tarde' ? 'wb_sunny' : 'bedtime';
}

function encerrarAbertura() {
  if (aberturaEncerrada) return;
  aberturaEncerrada = true;

  if (timerAbertura !== null) {
    window.clearTimeout(timerAbertura);
    timerAbertura = null;
  }
  if (intervaloContagem !== null) {
    window.clearInterval(intervaloContagem);
    intervaloContagem = null;
  }

  elementos.secaoAbertura.hidden = true;
  elementos.secaoLeitura.hidden = false;
}

function iniciarAbertura() {
  atualizarAbertura();

  let segundosRestantes = Math.ceil(DURACAO_ABERTURA_MS / 1000);
  elementos.contadorAbertura.textContent = `${segundosRestantes}s`;

  intervaloContagem = window.setInterval(() => {
    segundosRestantes -= 1;
    if (segundosRestantes > 0) {
      elementos.contadorAbertura.textContent = `${segundosRestantes}s`;
    }
  }, 1000);

  timerAbertura = window.setTimeout(encerrarAbertura, DURACAO_ABERTURA_MS);

  const pularPorTeclado = (evento) => {
    if (aberturaEncerrada) return;
    if (evento.key === 'Enter' || evento.key === ' ' || evento.key === 'Escape') {
      evento.preventDefault();
      encerrarAbertura();
    }
  };

  elementos.cartaoAbertura.addEventListener('click', encerrarAbertura);
  elementos.cartaoAbertura.addEventListener('keydown', pularPorTeclado);
  elementos.btnPularAbertura.addEventListener('click', encerrarAbertura);
  document.addEventListener('keydown', (evento) => {
    if (!aberturaEncerrada && evento.key === 'Escape') {
      encerrarAbertura();
    }
  });
}

function renderizarFio() {
  if (usandoReserva) {
    elementos.avisoReserva.hidden = false;
    elementos.painelFimCiclo.hidden = true;
    elementos.fioContagem.textContent = 'Fio de reserva';
    elementos.textoSeloBaralho.textContent = 'Modo de reserva';
    elementos.fioCategoriaTexto.textContent = FRASE_RESERVA.categoria;
    elementos.fioTexto.textContent = `“${FRASE_RESERVA.texto}”`;
    elementos.fioAutor.textContent = `— ${FRASE_RESERVA.autor}`;
    return;
  }

  elementos.avisoReserva.hidden = true;

  const idAtual = obterIdAtual(estadoApp.baralhoNormal);
  const frase = mapaFrases.get(idAtual) ?? FRASE_RESERVA;
  const progresso = obterProgresso(estadoApp.baralhoNormal);

  const textoRestantes =
    progresso.restantes === 1 ? 'Resta 1' : `Restam ${progresso.restantes}`;

  elementos.fioContagem.textContent = `Fio ${progresso.vistas} de ${progresso.total} · ${textoRestantes}`;
  elementos.textoSeloBaralho.textContent = `${progresso.vistas}/${progresso.total} · ${textoRestantes}`;
  elementos.fioCategoriaTexto.textContent = frase.categoria;
  elementos.fioTexto.textContent = `“${frase.texto}”`;
  elementos.fioAutor.textContent = `— ${frase.autor}`;
}

function persistirEstado() {
  const storage = obterStorageSeguro();
  const salvo = salvarEstado(storage, estadoApp);
  if (!salvo) {
    elementos.avisoArmazenamento.hidden = false;
  }
}

function aoClicarProximoFio() {
  if (usandoReserva) {
    renderizarFio();
    return;
  }

  const resultado = avancarBaralho(estadoApp.baralhoNormal);

  if (resultado.cicloConcluido) {
    elementos.painelFimCiclo.hidden = false;
    elementos.btnNovoCiclo.focus();
    return;
  }

  elementos.painelFimCiclo.hidden = true;
  estadoApp.baralhoNormal = resultado.baralho;
  persistirEstado();
  renderizarFio();
}

function aoClicarNovoCiclo() {
  if (usandoReserva) return;

  estadoApp.baralhoNormal = reiniciarCiclo(estadoApp.baralhoNormal, idsValidos);
  elementos.painelFimCiclo.hidden = true;
  persistirEstado();
  renderizarFio();
  elementos.btnProximoFio.focus();
}

async function carregarAcervoNormal() {
  try {
    const resposta = await window.fetch('./data/frases-normal.json');
    if (!resposta.ok) {
      return { validos: [], recusados: [], erroGeral: `Erro HTTP ${resposta.status}` };
    }
    const dados = await resposta.json();
    return validarFrases(dados);
  } catch {
    return { validos: [], recusados: [], erroGeral: 'Falha ao carregar o acervo de frases.' };
  }
}

async function iniciar() {
  iniciarAbertura();

  const storage = obterStorageSeguro();
  const carregado = carregarEstado(storage);
  estadoApp = carregado.estado;

  if (!carregado.armazenamentoDisponivel) {
    elementos.avisoArmazenamento.hidden = false;
  }

  const resultadoAcervo = await carregarAcervoNormal();

  if (resultadoAcervo.validos.length === 0) {
    usandoReserva = true;
    renderizarFio();
  } else {
    usandoReserva = false;
    mapaFrases = new Map(resultadoAcervo.validos.map((frase) => [frase.id, frase]));
    idsValidos = resultadoAcervo.validos.map((frase) => frase.id);
    estadoApp.baralhoNormal = sincronizarBaralho(estadoApp.baralhoNormal, idsValidos);
    persistirEstado();
    renderizarFio();
  }

  elementos.btnProximoFio.addEventListener('click', aoClicarProximoFio);
  elementos.btnNovoCiclo.addEventListener('click', aoClicarNovoCiclo);
}

iniciar();
