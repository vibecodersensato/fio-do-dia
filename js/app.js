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
import { formatarFioDev, normalizarFormatoDev } from './formato-dev.js';

const DURACAO_ABERTURA_MS = 4000;

const elementos = {
  btnMarca: document.getElementById('btn-marca'),
  marcaTitulo: document.getElementById('marca-titulo'),
  btnAlternarModo: document.getElementById('btn-alternar-modo'),
  iconeAlternarModo: document.getElementById('icone-alternar-modo'),
  textoAlternarModo: document.getElementById('texto-alternar-modo'),
  secaoAbertura: document.getElementById('secao-abertura'),
  cartaoAbertura: document.getElementById('cartao-abertura'),
  iconePeriodo: document.getElementById('icone-periodo'),
  textoEtiquetaAbertura: document.getElementById('texto-etiqueta-abertura'),
  contadorAbertura: document.getElementById('contador-abertura'),
  aberturaCorpoNormal: document.getElementById('abertura-corpo-normal'),
  aberturaCorpoDev: document.getElementById('abertura-corpo-dev'),
  saudacaoTitulo: document.getElementById('saudacao-titulo'),
  saudacaoSubtitulo: document.getElementById('saudacao-subtitulo'),
  saudacaoDevTitulo: document.getElementById('saudacao-dev-titulo'),
  saudacaoDevSubtitulo: document.getElementById('saudacao-dev-subtitulo'),
  btnPularAbertura: document.getElementById('btn-pular-abertura'),
  secaoLeitura: document.getElementById('secao-leitura'),
  avisoProva: document.getElementById('aviso-prova'),
  avisoProvaTitulo: document.getElementById('aviso-prova-titulo'),
  avisoProvaDescricao: document.getElementById('aviso-prova-descricao'),
  avisoReserva: document.getElementById('aviso-reserva'),
  avisoArmazenamento: document.getElementById('aviso-armazenamento'),
  painelFimCiclo: document.getElementById('painel-fim-ciclo'),
  btnNovoCiclo: document.getElementById('btn-novo-ciclo'),
  fioContagem: document.getElementById('fio-contagem'),
  fioCategoriaIcone: document.getElementById('fio-categoria-icone'),
  fioCategoriaTexto: document.getElementById('fio-categoria-texto'),
  fioDevPrefixo: document.getElementById('fio-dev-prefixo'),
  fioTexto: document.getElementById('fio-texto'),
  fioAutor: document.getElementById('fio-autor'),
  barraAcoesLeitura: document.getElementById('barra-acoes-leitura'),
  seletorFormatoDev: document.getElementById('seletor-formato-dev'),
  btnFormatoCommit: document.getElementById('btn-formato-commit'),
  btnFormatoComentario: document.getElementById('btn-formato-comentario'),
  btnProximoFio: document.getElementById('btn-proximo-fio'),
  textoSeloBaralho: document.getElementById('texto-selo-baralho'),
  rodapeTexto: document.getElementById('rodape-texto'),
};

let estadoApp = null;
const acervos = {
  normal: { mapa: new Map(), ids: [], usandoReserva: false },
  dev: { mapa: new Map(), ids: [], usandoReserva: false },
};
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

function obterModoAtivo() {
  return estadoApp.devDesbloqueado && estadoApp.modoAtual === 'dev' ? 'dev' : 'normal';
}

function obterChaveBaralho(modo) {
  return modo === 'dev' ? 'baralhoDev' : 'baralhoNormal';
}

function aplicarTemaEMarca() {
  const modo = obterModoAtivo();
  const ehDev = modo === 'dev';

  document.body.dataset.modo = modo;
  document.title = ehDev ? 'thread.do.dia — Fio do Dia' : 'Fio do Dia';
  elementos.marcaTitulo.textContent = ehDev ? 'thread.do.dia' : 'Fio do Dia';
  elementos.rodapeTexto.textContent = ehDev
    ? 'thread.do.dia · Pílulas de tecnologia sem anúncios e sem repetições precoces.'
    : 'Fio do Dia · Leitura calma, sem anúncios e sem repetições precoces.';

  elementos.btnAlternarModo.hidden = !estadoApp.devDesbloqueado;
  if (estadoApp.devDesbloqueado) {
    elementos.iconeAlternarModo.textContent = ehDev ? 'auto_stories' : 'terminal';
    elementos.textoAlternarModo.textContent = ehDev ? 'Modo normal' : 'Modo dev';
  }

  elementos.seletorFormatoDev.hidden = !ehDev;
  elementos.barraAcoesLeitura.classList.toggle('somente-proximo', !ehDev);

  const formato = normalizarFormatoDev(estadoApp.formatoDev);
  elementos.btnFormatoCommit.setAttribute('aria-pressed', String(formato === 'commit'));
  elementos.btnFormatoComentario.setAttribute('aria-pressed', String(formato === 'comentario'));
}

function atualizarAbertura() {
  const modo = obterModoAtivo();
  const ehDev = modo === 'dev';
  const saudacao = obterSaudacao(new Date(), modo);

  elementos.aberturaCorpoNormal.hidden = ehDev;
  elementos.aberturaCorpoDev.hidden = !ehDev;
  elementos.textoEtiquetaAbertura.textContent = ehDev
    ? 'boot :: thread.do.dia'
    : 'Abrindo a página do dia...';
  elementos.iconePeriodo.textContent =
    saudacao.periodo === 'manha' || saudacao.periodo === 'tarde' ? 'wb_sunny' : 'bedtime';

  elementos.saudacaoTitulo.textContent = saudacao.titulo;
  elementos.saudacaoSubtitulo.textContent = saudacao.subtitulo;
  elementos.saudacaoDevTitulo.textContent = saudacao.titulo;
  elementos.saudacaoDevSubtitulo.textContent = saudacao.subtitulo;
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
  aplicarTemaEMarca();

  const modo = obterModoAtivo();
  const ehDev = modo === 'dev';
  const acervo = acervos[modo];
  const baralho = estadoApp[obterChaveBaralho(modo)];

  elementos.fioCategoriaIcone.textContent = ehDev ? 'terminal' : 'auto_stories';

  if (acervo.usandoReserva) {
    elementos.avisoReserva.hidden = false;
    elementos.painelFimCiclo.hidden = true;
    elementos.fioContagem.textContent = 'Fio de reserva';
    elementos.textoSeloBaralho.textContent = 'Modo de reserva';
    elementos.fioCategoriaTexto.textContent = FRASE_RESERVA.categoria;

    if (ehDev) {
      const formatado = formatarFioDev(FRASE_RESERVA, estadoApp.formatoDev);
      elementos.fioDevPrefixo.hidden = false;
      elementos.fioDevPrefixo.textContent = formatado.prefixo;
      elementos.fioTexto.textContent = formatado.corpo;
      elementos.fioAutor.textContent = formatado.autor;
    } else {
      elementos.fioDevPrefixo.hidden = true;
      elementos.fioTexto.textContent = `“${FRASE_RESERVA.texto}”`;
      elementos.fioAutor.textContent = `— ${FRASE_RESERVA.autor}`;
    }
    return;
  }

  elementos.avisoReserva.hidden = true;

  const idAtual = obterIdAtual(baralho);
  const frase = acervo.mapa.get(idAtual) ?? FRASE_RESERVA;
  const progresso = obterProgresso(baralho);
  const textoRestantes =
    progresso.restantes === 1 ? 'Resta 1' : `Restam ${progresso.restantes}`;

  elementos.fioContagem.textContent = `Fio ${progresso.vistas} de ${progresso.total} · ${textoRestantes}`;
  elementos.textoSeloBaralho.textContent = `${progresso.vistas}/${progresso.total} · ${textoRestantes}`;
  elementos.fioCategoriaTexto.textContent = frase.categoria;

  if (ehDev) {
    const formatado = formatarFioDev(frase, estadoApp.formatoDev);
    elementos.fioDevPrefixo.hidden = false;
    elementos.fioDevPrefixo.textContent = formatado.prefixo;
    elementos.fioTexto.textContent = formatado.corpo;
    elementos.fioAutor.textContent = formatado.autor;
  } else {
    elementos.fioDevPrefixo.hidden = true;
    elementos.fioTexto.textContent = `“${frase.texto}”`;
    elementos.fioAutor.textContent = `— ${frase.autor}`;
  }
}

function persistirEstado() {
  const storage = obterStorageSeguro();
  const salvo = salvarEstado(storage, estadoApp);
  if (!salvo) {
    elementos.avisoArmazenamento.hidden = false;
  }
}

function aoClicarProximoFio() {
  const modo = obterModoAtivo();
  const acervo = acervos[modo];

  if (acervo.usandoReserva) {
    renderizarFio();
    return;
  }

  const chave = obterChaveBaralho(modo);
  const resultado = avancarBaralho(estadoApp[chave]);

  if (resultado.cicloConcluido) {
    elementos.painelFimCiclo.hidden = false;
    elementos.btnNovoCiclo.focus();
    return;
  }

  elementos.painelFimCiclo.hidden = true;
  estadoApp[chave] = resultado.baralho;
  persistirEstado();
  renderizarFio();
}

function aoClicarNovoCiclo() {
  const modo = obterModoAtivo();
  const acervo = acervos[modo];
  if (acervo.usandoReserva) return;

  const chave = obterChaveBaralho(modo);
  estadoApp[chave] = reiniciarCiclo(estadoApp[chave], acervo.ids);
  elementos.painelFimCiclo.hidden = true;
  persistirEstado();
  renderizarFio();
  elementos.btnProximoFio.focus();
}

function alternarModo() {
  if (!estadoApp.devDesbloqueado) return;
  estadoApp.modoAtual = obterModoAtivo() === 'dev' ? 'normal' : 'dev';
  elementos.painelFimCiclo.hidden = true;
  elementos.avisoProva.hidden = true;
  persistirEstado();
  renderizarFio();
}

function definirFormatoDev(formato) {
  estadoApp.formatoDev = normalizarFormatoDev(formato);
  persistirEstado();
  renderizarFio();
}

async function carregarArquivoFrases(caminho) {
  try {
    const resposta = await window.fetch(caminho);
    if (!resposta.ok) {
      return { validos: [], recusados: [], erroGeral: `Erro HTTP ${resposta.status}` };
    }
    const dados = await resposta.json();
    return validarFrases(dados);
  } catch {
    return { validos: [], recusados: [], erroGeral: 'Falha ao carregar o acervo.' };
  }
}

function configurarAcervo(modo, resultado) {
  const chave = obterChaveBaralho(modo);
  if (resultado.validos.length === 0) {
    acervos[modo] = { mapa: new Map(), ids: [], usandoReserva: true };
    return;
  }

  const mapa = new Map(resultado.validos.map((frase) => [frase.id, frase]));
  const ids = resultado.validos.map((frase) => frase.id);
  acervos[modo] = { mapa, ids, usandoReserva: false };
  estadoApp[chave] = sincronizarBaralho(estadoApp[chave], ids);
}

async function iniciar() {
  const storage = obterStorageSeguro();
  const carregado = carregarEstado(storage);
  estadoApp = carregado.estado;

  if (!estadoApp.devDesbloqueado) {
    estadoApp.modoAtual = 'normal';
  }

  if (!carregado.armazenamentoDisponivel) {
    elementos.avisoArmazenamento.hidden = false;
  }

  aplicarTemaEMarca();
  iniciarAbertura();

  const [resNormal, resDev] = await Promise.all([
    carregarArquivoFrases('./data/frases-normal.json'),
    carregarArquivoFrases('./data/frases-dev.json'),
  ]);

  configurarAcervo('normal', resNormal);
  configurarAcervo('dev', resDev);
  persistirEstado();
  renderizarFio();

  elementos.btnProximoFio.addEventListener('click', aoClicarProximoFio);
  elementos.btnNovoCiclo.addEventListener('click', aoClicarNovoCiclo);
  elementos.btnAlternarModo.addEventListener('click', alternarModo);
  elementos.btnFormatoCommit.addEventListener('click', () => definirFormatoDev('commit'));
  elementos.btnFormatoComentario.addEventListener('click', () => definirFormatoDev('comentario'));
}

iniciar();
