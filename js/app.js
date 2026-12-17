import { FRASE_RESERVA, validarFrases, validarDesafios } from './validador.js';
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
import {
  obterTempoEsperaRestanteMs,
  sortearDesafios,
  avaliarResposta,
  avaliarResultadoProva,
} from './prova.js';
import { registrarVisitaDiaria, obterNivelDev } from './sequencia.js';
import {
  ehFavorita,
  alternarFavorita,
  removerFavorita,
  listarFavoritasOrdenadas,
} from './favoritas.js';
import { interpretarAtalhoDev } from './atalhos.js';
import {
  gerarTextoCompartilhamento,
  desenharCartaoNoCanvas,
  compartilharTexto,
  compartilharImagem,
} from './compartilhar.js';
import { ehAmbienteTestes, gerarRelatorioValidacao } from './ambiente-testes.js';

const DURACAO_ABERTURA_MS = 4000;
const JANELA_TOQUES_MS = 4000;
const TOQUES_PISTA = 3;
const TOQUES_DESBLOQUEIO = 5;
const LETRAS_ALTERNATIVAS = ['A', 'B', 'C', 'D'];

const elementos = {
  btnMarca: document.getElementById('btn-marca'),
  marcaTitulo: document.getElementById('marca-titulo'),
  btnAlternarModo: document.getElementById('btn-alternar-modo'),
  iconeAlternarModo: document.getElementById('icone-alternar-modo'),
  textoAlternarModo: document.getElementById('texto-alternar-modo'),
  textoSequencia: document.getElementById('texto-sequencia'),
  textoNivelDev: document.getElementById('texto-nivel-dev'),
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
  avisoOfflinePrimeiraVisita: document.getElementById('aviso-offline-primeira-visita'),
  btnTentarReconectar: document.getElementById('btn-tentar-reconectar'),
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
  barraDevExtra: document.getElementById('barra-dev-extra'),
  seletorFormatoDev: document.getElementById('seletor-formato-dev'),
  btnFormatoCommit: document.getElementById('btn-formato-commit'),
  btnFormatoComentario: document.getElementById('btn-formato-comentario'),
  btnFavoritar: document.getElementById('btn-favoritar'),
  iconeFavoritar: document.getElementById('icone-favoritar'),
  textoFavoritar: document.getElementById('texto-favoritar'),
  btnCompartilhar: document.getElementById('btn-compartilhar'),
  btnVerFavoritas: document.getElementById('btn-ver-favoritas'),
  textoVerFavoritas: document.getElementById('texto-ver-favoritas'),
  btnProximoFio: document.getElementById('btn-proximo-fio'),
  textoSeloBaralho: document.getElementById('texto-selo-baralho'),
  rodape: document.querySelector('.rodape'),
  rodapeTexto: document.getElementById('rodape-texto'),
  secaoCompartilhar: document.getElementById('secao-compartilhar'),
  btnVoltarCompartilhar: document.getElementById('btn-voltar-compartilhar'),
  avisoCompartilhar: document.getElementById('aviso-compartilhar'),
  avisoCompartilharIcone: document.getElementById('aviso-compartilhar-icone'),
  avisoCompartilharTitulo: document.getElementById('aviso-compartilhar-titulo'),
  avisoCompartilharDescricao: document.getElementById('aviso-compartilhar-descricao'),
  canvasPrevia: document.getElementById('canvas-previa'),
  btnCompartilharTexto: document.getElementById('btn-compartilhar-texto'),
  btnCompartilharImagem: document.getElementById('btn-compartilhar-imagem'),
  opcoesCompartilharDev: document.getElementById('opcoes-compartilhar-dev'),
  btnCompartilharComentario: document.getElementById('btn-compartilhar-comentario'),
  btnCompartilharCommit: document.getElementById('btn-compartilhar-commit'),
  contadorFavoritas: document.getElementById('contador-favoritas'),
  listaFavoritas: document.getElementById('lista-favoritas'),
  favoritasVazio: document.getElementById('favoritas-vazio'),
  toastFeedback: document.getElementById('toast-feedback'),
  toastIcone: document.getElementById('toast-icone'),
  toastMensagem: document.getElementById('toast-mensagem'),
  secaoProva: document.getElementById('secao-prova'),
  btnVoltarProva: document.getElementById('btn-voltar-prova'),
  provaEtapa: document.getElementById('prova-etapa'),
  provaAcertos: document.getElementById('prova-acertos'),
  provaEtapaDesafio: document.getElementById('prova-etapa-desafio'),
  provaPergunta: document.getElementById('prova-pergunta'),
  provaAlternativas: document.getElementById('prova-alternativas'),
  provaFeedback: document.getElementById('prova-feedback'),
  provaFeedbackIcone: document.getElementById('prova-feedback-icone'),
  provaFeedbackTitulo: document.getElementById('prova-feedback-titulo'),
  provaFeedbackExplicacao: document.getElementById('prova-feedback-explicacao'),
  btnProximoDesafio: document.getElementById('btn-proximo-desafio'),
  textoProximoDesafio: document.getElementById('texto-proximo-desafio'),
  provaResultadoAprovado: document.getElementById('prova-resultado-aprovado'),
  provaAprovadoTitulo: document.getElementById('prova-aprovado-titulo'),
  btnEntrarDev: document.getElementById('btn-entrar-dev'),
  provaResultadoReprovado: document.getElementById('prova-resultado-reprovado'),
  provaReprovadoSelo: document.getElementById('prova-reprovado-selo'),
  provaFraseNormal: document.getElementById('prova-frase-normal'),
  provaEsperaTexto: document.getElementById('prova-espera-texto'),
  btnVoltarNormalPosReprovacao: document.getElementById('btn-voltar-normal-pos-reprovacao'),
};

let estadoApp = null;
const acervos = {
  normal: { mapa: new Map(), ids: [], usandoReserva: false },
  dev: { mapa: new Map(), ids: [], usandoReserva: false },
};
let desafiosValidos = [];
let aberturaEncerrada = false;
let timerAbertura = null;
let intervaloContagem = null;
let contagemToques = 0;
let timerToques = null;
let timerPista = null;
let intervaloEsperaProva = null;
let timerToast = null;
const timersBotoes = new WeakMap();

let sessaoProva = {
  ativa: false,
  desafios: [],
  indice: 0,
  acertos: 0,
  respondido: false,
};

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

  elementos.btnAlternarModo.hidden = !estadoApp.devDesbloqueado || sessaoProva.ativa;
  if (estadoApp.devDesbloqueado) {
    elementos.iconeAlternarModo.textContent = ehDev ? 'auto_stories' : 'terminal';
    elementos.textoAlternarModo.textContent = ehDev ? 'Modo normal' : 'Modo dev';
  }

  elementos.barraDevExtra.hidden = !ehDev;

  const formato = normalizarFormatoDev(estadoApp.formatoDev);
  elementos.btnFormatoCommit.setAttribute('aria-pressed', String(formato === 'commit'));
  elementos.btnFormatoComentario.setAttribute('aria-pressed', String(formato === 'comentario'));

  const dias = estadoApp.sequencia?.atual || 1;
  elementos.textoSequencia.textContent =
    dias === 1 ? 'Sequência: 1 dia' : `Sequência: ${dias} dias`;
  const nivel = obterNivelDev(estadoApp.sequencia?.maior || dias);
  elementos.textoNivelDev.hidden = !ehDev;
  elementos.textoNivelDev.textContent = `· Nível: ${nivel.nome}`;
  elementos.textoVerFavoritas.textContent = `Favoritas (${estadoApp.favoritas.length})`;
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
  if (!sessaoProva.ativa) {
    elementos.secaoLeitura.hidden = false;
  }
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
    atualizarBotaoFavoritar(null, modo);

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
  atualizarBotaoFavoritar(frase.id, modo);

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

function atualizarBotaoFavoritar(fraseId, modo) {
  const ativa = Boolean(fraseId) && ehFavorita(estadoApp.favoritas, fraseId, modo);
  elementos.btnFavoritar.disabled = !fraseId;
  elementos.btnFavoritar.setAttribute('aria-pressed', String(ativa));
  elementos.btnFavoritar.classList.toggle('btn-favorito-ativo', ativa);
  elementos.iconeFavoritar.textContent = ativa ? 'bookmark' : 'bookmark_add';
  elementos.textoFavoritar.textContent = ativa ? 'Favoritada' : 'Favoritar';
}

function aoClicarFavoritar() {
  const modo = obterModoAtivo();
  const acervo = acervos[modo];
  if (acervo.usandoReserva) return;

  const idAtual = obterIdAtual(estadoApp[obterChaveBaralho(modo)]);
  if (!idAtual) return;

  const res = alternarFavorita(estadoApp.favoritas, idAtual, modo);
  estadoApp.favoritas = res.favoritas;
  persistirEstado();
  renderizarFio();
}

function obterFraseAtual() {
  const modo = obterModoAtivo();
  const acervo = acervos[modo];
  if (acervo.usandoReserva) return FRASE_RESERVA;
  const idAtual = obterIdAtual(estadoApp[obterChaveBaralho(modo)]);
  return acervo.mapa.get(idAtual) ?? FRASE_RESERVA;
}

function mostrarToast(mensagem, erro = false) {
  elementos.toastFeedback.classList.toggle('toast-erro', erro);
  elementos.toastIcone.textContent = erro ? 'warning' : 'check_circle';
  elementos.toastMensagem.textContent = mensagem;
  elementos.toastFeedback.hidden = false;

  if (timerToast !== null) {
    window.clearTimeout(timerToast);
  }
  timerToast = window.setTimeout(() => {
    elementos.toastFeedback.hidden = true;
    timerToast = null;
  }, 3500);
}

function confirmarBotao(botao, rotuloTemporario) {
  if (!botao) return;
  const iconeEl = botao.querySelector('.material-symbols-outlined');
  const textoEl = botao.querySelector('span:not(.material-symbols-outlined)');
  if (!textoEl) return;

  if (!botao.dataset.rotuloOriginal) {
    botao.dataset.rotuloOriginal = textoEl.textContent;
  }
  if (iconeEl && !botao.dataset.iconeOriginal) {
    botao.dataset.iconeOriginal = iconeEl.textContent;
  }

  const timerAnterior = timersBotoes.get(botao);
  if (timerAnterior) {
    window.clearTimeout(timerAnterior);
  }

  botao.classList.add('btn-feedback-ok');
  if (iconeEl) iconeEl.textContent = 'check_circle';
  textoEl.textContent = rotuloTemporario;

  const novoTimer = window.setTimeout(() => {
    botao.classList.remove('btn-feedback-ok');
    if (iconeEl && botao.dataset.iconeOriginal) {
      iconeEl.textContent = botao.dataset.iconeOriginal;
    }
    if (botao.dataset.rotuloOriginal) {
      textoEl.textContent = botao.dataset.rotuloOriginal;
    }
    timersBotoes.delete(botao);
  }, 1800);

  timersBotoes.set(botao, novoTimer);
}

function mostrarAvisoCompartilhar(titulo, descricao, erro = false) {
  elementos.avisoCompartilhar.classList.toggle('alerta-destaque', !erro);
  elementos.avisoCompartilhar.classList.toggle('alerta-erro', erro);
  elementos.avisoCompartilharIcone.textContent = erro ? 'warning' : 'check_circle';
  elementos.avisoCompartilharTitulo.textContent = titulo;
  elementos.avisoCompartilharDescricao.textContent = descricao;
  elementos.avisoCompartilhar.hidden = false;
  mostrarToast(descricao, erro);
}

function renderizarListaFavoritas() {
  const ordenadas = listarFavoritasOrdenadas(estadoApp.favoritas);
  const qtd = ordenadas.length;
  elementos.contadorFavoritas.textContent = qtd === 1 ? '1 salva' : `${qtd} salvas`;
  elementos.textoVerFavoritas.textContent = `Favoritas (${qtd})`;
  elementos.listaFavoritas.textContent = '';

  if (qtd === 0) {
    elementos.favoritasVazio.hidden = false;
    return;
  }

  elementos.favoritasVazio.hidden = true;

  ordenadas.forEach((item) => {
    const acervoOrigem = acervos[item.modo];
    const frase = acervoOrigem?.mapa.get(item.fraseId);
    if (!frase) return;

    const li = document.createElement('li');
    li.className = 'item-favorita';

    const corpo = document.createElement('div');
    corpo.className = 'item-favorita-corpo';

    const pTexto = document.createElement('p');
    pTexto.className = item.modo === 'dev' ? 'item-favorita-texto texto-dev' : 'item-favorita-texto';
    pTexto.textContent = item.modo === 'dev' ? `"${frase.texto}"` : `“${frase.texto}”`;

    const meta = document.createElement('span');
    meta.className = item.modo === 'dev' ? 'item-favorita-meta meta-dev' : 'item-favorita-meta';

    const iconeModo = document.createElement('span');
    iconeModo.className = 'material-symbols-outlined icone-sm';
    iconeModo.setAttribute('aria-hidden', 'true');
    iconeModo.textContent = item.modo === 'dev' ? 'terminal' : 'auto_stories';

    const rotuloModo = document.createElement('span');
    rotuloModo.textContent = item.modo === 'dev' ? 'Modo dev · thread.do.dia' : 'Modo normal';

    meta.append(iconeModo, rotuloModo);
    corpo.append(pTexto, meta);

    const btnRemover = document.createElement('button');
    btnRemover.type = 'button';
    btnRemover.className = 'btn-remover-favorita';
    btnRemover.setAttribute('aria-label', 'Remover frase das favoritas');

    const iconeRemover = document.createElement('span');
    iconeRemover.className = 'material-symbols-outlined icone-md';
    iconeRemover.setAttribute('aria-hidden', 'true');
    iconeRemover.textContent = 'bookmark_remove';

    btnRemover.append(iconeRemover);
    btnRemover.addEventListener('click', () => {
      estadoApp.favoritas = removerFavorita(estadoApp.favoritas, item.fraseId, item.modo);
      persistirEstado();
      renderizarListaFavoritas();
      renderizarFio();
    });

    li.append(corpo, btnRemover);
    elementos.listaFavoritas.append(li);
  });
}

function atualizarPreviaCanvas() {
  const modo = obterModoAtivo();
  const frase = obterFraseAtual();
  try {
    desenharCartaoNoCanvas(elementos.canvasPrevia, frase, modo, estadoApp.formatoDev);
  } catch {
    // fallback será acionado caso o usuário tente compartilhar a imagem
  }
}

function abrirTelaCompartilhar() {
  if (!aberturaEncerrada) {
    encerrarAbertura();
  }
  document.body.dataset.tela = 'compartilhar';
  elementos.secaoLeitura.hidden = true;
  elementos.secaoProva.hidden = true;
  elementos.secaoCompartilhar.hidden = false;
  elementos.avisoCompartilhar.hidden = true;
  elementos.opcoesCompartilharDev.hidden = obterModoAtivo() !== 'dev';

  atualizarPreviaCanvas();
  renderizarListaFavoritas();
  elementos.btnVoltarCompartilhar.focus();
}

function fecharTelaCompartilhar() {
  document.body.dataset.tela = 'leitura';
  elementos.secaoCompartilhar.hidden = true;
  elementos.secaoLeitura.hidden = false;
  renderizarFio();
  elementos.btnProximoFio.focus();
}

async function executarCompartilhamentoTexto(formato = 'texto', botaoOrigem = null) {
  const modo = obterModoAtivo();
  const frase = obterFraseAtual();
  const texto = gerarTextoCompartilhamento(frase, modo, formato);
  const res = await compartilharTexto(texto);
  if (res.metodo === 'cancelado') return;
  if (res.ok) {
    confirmarBotao(botaoOrigem, res.metodo === 'copia' ? 'Copiado!' : 'Compartilhado!');
  }
  mostrarAvisoCompartilhar(
    res.ok ? 'Pronto para compartilhar' : 'Não foi possível compartilhar',
    res.mensagem,
    !res.ok
  );
}

async function executarCompartilhamentoImagem(botaoOrigem = null) {
  const modo = obterModoAtivo();
  const frase = obterFraseAtual();
  const formato = modo === 'dev' ? estadoApp.formatoDev : 'texto';
  const textoFallback = gerarTextoCompartilhamento(frase, modo, formato);
  const nomeArquivo = modo === 'dev' ? 'thread-do-dia.png' : 'fio-do-dia.png';

  try {
    desenharCartaoNoCanvas(elementos.canvasPrevia, frase, modo, estadoApp.formatoDev);
  } catch {
    const resTexto = await compartilharTexto(textoFallback);
    mostrarAvisoCompartilhar(
      'Imagem indisponível — enviado em texto',
      `Não foi possível gerar a imagem agora. ${resTexto.mensagem}`,
      !resTexto.ok
    );
    return;
  }

  const res = await compartilharImagem(elementos.canvasPrevia, textoFallback, nomeArquivo);
  if (res.metodo === 'cancelado') return;
  if (res.ok) {
    const rotulo =
      res.metodo === 'download-png'
        ? 'Imagem baixada!'
        : res.metodo === 'nativo-imagem'
          ? 'Compartilhada!'
          : 'Texto copiado!';
    confirmarBotao(botaoOrigem, rotulo);
  }
  mostrarAvisoCompartilhar(
    res.metodo === 'fallback-texto' ? 'Fallback para texto' : 'Imagem pronta!',
    res.mensagem,
    !res.ok
  );
}

function aoPressionarTeclaGlobal(evento) {
  if (document.body.dataset.tela === 'compartilhar' && evento.key === 'Escape') {
    evento.preventDefault();
    fecharTelaCompartilhar();
    return;
  }

  const acao = interpretarAtalhoDev(evento, {
    modo: obterModoAtivo(),
    tela: document.body.dataset.tela || 'leitura',
    aberturaEncerrada,
  });
  if (!acao) return;

  evento.preventDefault();
  if (acao === 'proximo') {
    aoClicarProximoFio();
  } else if (acao === 'favoritar') {
    aoClicarFavoritar();
  } else if (acao === 'compartilhar') {
    abrirTelaCompartilhar();
  }
}

function persistirEstado() {
  const storage = obterStorageSeguro();
  const salvo = salvarEstado(storage, estadoApp);
  if (!salvo) {
    elementos.avisoArmazenamento.hidden = false;
  }
}

function limparContagemEspera() {
  if (intervaloEsperaProva !== null) {
    window.clearInterval(intervaloEsperaProva);
    intervaloEsperaProva = null;
  }
}

function mostrarAvisoProva(titulo, descricao) {
  elementos.avisoProvaTitulo.textContent = titulo;
  elementos.avisoProvaDescricao.textContent = descricao;
  elementos.avisoProva.hidden = false;
}

function fecharProvaVoltarLeitura() {
  limparContagemEspera();
  sessaoProva.ativa = false;
  document.body.dataset.tela = 'leitura';
  elementos.secaoProva.hidden = true;
  elementos.secaoLeitura.hidden = false;
  renderizarFio();
  elementos.btnProximoFio.focus();
}

function limparPrefixoAlternativa(texto) {
  return texto.replace(/^[A-D]\)\s*/i, '');
}

function renderizarDesafioAtual() {
  const desafio = sessaoProva.desafios[sessaoProva.indice];
  const total = sessaoProva.desafios.length;

  sessaoProva.respondido = false;
  elementos.provaEtapa.textContent = `Desafio ${sessaoProva.indice + 1} de ${total}`;
  elementos.provaAcertos.textContent = `Acertos: ${sessaoProva.acertos}`;
  elementos.provaPergunta.textContent = desafio.pergunta;
  elementos.provaFeedback.hidden = true;
  elementos.btnProximoDesafio.hidden = true;
  elementos.provaAlternativas.textContent = '';

  desafio.alternativas.forEach((textoAlt, idx) => {
    const letra = LETRAS_ALTERNATIVAS[idx];
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'btn-alternativa';
    botao.dataset.letra = letra;

    const spanLetra = document.createElement('span');
    spanLetra.className = 'alternativa-letra';
    spanLetra.textContent = letra;

    const spanTexto = document.createElement('span');
    spanTexto.className = 'alternativa-texto';
    spanTexto.textContent = limparPrefixoAlternativa(textoAlt);

    botao.append(spanLetra, spanTexto);
    botao.addEventListener('click', () => aoResponderDesafio(letra));
    elementos.provaAlternativas.append(botao);
  });
}

function aoResponderDesafio(letraEscolhida) {
  if (sessaoProva.respondido) return;
  sessaoProva.respondido = true;

  const desafio = sessaoProva.desafios[sessaoProva.indice];
  const avaliacao = avaliarResposta(desafio, letraEscolhida);

  if (avaliacao.acertou) {
    sessaoProva.acertos += 1;
  }

  elementos.provaAcertos.textContent = `Acertos: ${sessaoProva.acertos}`;

  const botoes = elementos.provaAlternativas.querySelectorAll('.btn-alternativa');
  botoes.forEach((botao) => {
    botao.disabled = true;
    const letra = botao.dataset.letra;
    if (letra === avaliacao.respostaCerta) {
      botao.classList.add('alternativa-certa');
      const icone = document.createElement('span');
      icone.className = 'material-symbols-outlined icone-md';
      icone.setAttribute('aria-hidden', 'true');
      icone.textContent = 'check_circle';
      botao.append(icone);
    } else if (letra === letraEscolhida && !avaliacao.acertou) {
      botao.classList.add('alternativa-errada');
      const icone = document.createElement('span');
      icone.className = 'material-symbols-outlined icone-md';
      icone.setAttribute('aria-hidden', 'true');
      icone.textContent = 'cancel';
      botao.append(icone);
    }
  });

  elementos.provaFeedback.classList.toggle('alerta-destaque', avaliacao.acertou);
  elementos.provaFeedback.classList.toggle('alerta-erro', !avaliacao.acertou);
  elementos.provaFeedbackIcone.textContent = avaliacao.acertou ? 'check_circle' : 'cancel';
  elementos.provaFeedbackTitulo.textContent = avaliacao.acertou
    ? `Boa! Gabarito: ${avaliacao.respostaCerta}`
    : `Quase! Gabarito: ${avaliacao.respostaCerta}`;
  elementos.provaFeedbackExplicacao.textContent = avaliacao.explicacao;
  elementos.provaFeedback.hidden = false;

  const ehUltimo = sessaoProva.indice >= sessaoProva.desafios.length - 1;
  elementos.textoProximoDesafio.textContent = ehUltimo
    ? 'Ver resultado'
    : `Ir para o desafio ${sessaoProva.indice + 2} de ${sessaoProva.desafios.length}`;
  elementos.btnProximoDesafio.hidden = false;
  elementos.btnProximoDesafio.focus();
}

function concluirProva() {
  const resultado = avaliarResultadoProva(sessaoProva.acertos, sessaoProva.desafios.length);
  estadoApp.ultimosDesafiosIds = sessaoProva.desafios.map((d) => d.id);
  elementos.provaEtapaDesafio.hidden = true;

  if (resultado.aprovado) {
    estadoApp.devDesbloqueado = true;
    estadoApp.modoAtual = 'dev';
    estadoApp.ultimaFalhaProvaEm = null;
    persistirEstado();

    elementos.provaAprovadoTitulo.textContent = `${resultado.acertos} de ${resultado.total} acertos. Bem-vindo ao thread.do.dia!`;
    elementos.provaResultadoAprovado.hidden = false;
    elementos.provaResultadoReprovado.hidden = true;
    elementos.btnEntrarDev.focus();
    return;
  }

  estadoApp.ultimaFalhaProvaEm = Date.now();
  persistirEstado();

  const idNormal = obterIdAtual(estadoApp.baralhoNormal);
  const fraseNormal = acervos.normal.mapa.get(idNormal) ?? FRASE_RESERVA;

  elementos.provaReprovadoSelo.textContent = `ACESSO NEGADO (${resultado.acertos} de ${resultado.total})`;
  elementos.provaFraseNormal.textContent = `“${fraseNormal.texto}” — ${fraseNormal.autor}`;
  elementos.provaResultadoAprovado.hidden = true;
  elementos.provaResultadoReprovado.hidden = false;

  const atualizarEspera = () => {
    const restanteMs = obterTempoEsperaRestanteMs(estadoApp.ultimaFalhaProvaEm);
    if (restanteMs <= 0) {
      elementos.provaEsperaTexto.textContent =
        'Espera encerrada! Você já pode voltar e tentar novamente com outros desafios.';
      limparContagemEspera();
      return;
    }
    const seg = Math.ceil(restanteMs / 1000);
    elementos.provaEsperaTexto.textContent = `Nova tentativa (com outros desafios) liberada em ${seg}s.`;
  };

  atualizarEspera();
  limparContagemEspera();
  intervaloEsperaProva = window.setInterval(atualizarEspera, 1000);
  elementos.btnVoltarNormalPosReprovacao.focus();
}

function aoClicarProximoDesafio() {
  if (sessaoProva.indice < sessaoProva.desafios.length - 1) {
    sessaoProva.indice += 1;
    renderizarDesafioAtual();
    return;
  }
  concluirProva();
}

function iniciarProvaIdentidade() {
  if (!aberturaEncerrada) {
    encerrarAbertura();
  }

  const restanteMs = obterTempoEsperaRestanteMs(estadoApp.ultimaFalhaProvaEm);
  if (restanteMs > 0) {
    const seg = Math.ceil(restanteMs / 1000);
    mostrarAvisoProva(
      'Terminal esfriando...',
      `Aguarde ${seg}s para tentar a prova de identidade novamente com outros desafios.`
    );
    return;
  }

  const sorteio = sortearDesafios(desafiosValidos, estadoApp.ultimosDesafiosIds);
  if (!sorteio.ok) {
    mostrarAvisoProva('Prova temporariamente indisponível', sorteio.motivo);
    return;
  }

  elementos.avisoProva.hidden = true;
  sessaoProva = {
    ativa: true,
    desafios: sorteio.desafios,
    indice: 0,
    acertos: 0,
    respondido: false,
  };

  document.body.dataset.tela = 'prova';
  elementos.secaoLeitura.hidden = true;
  elementos.secaoProva.hidden = false;
  elementos.provaEtapaDesafio.hidden = false;
  elementos.provaResultadoAprovado.hidden = true;
  elementos.provaResultadoReprovado.hidden = true;
  aplicarTemaEMarca();
  renderizarDesafioAtual();
}

function aoTocarMarca() {
  if (estadoApp.devDesbloqueado || sessaoProva.ativa || obterModoAtivo() === 'dev') {
    return;
  }

  contagemToques += 1;

  if (timerToques !== null) {
    window.clearTimeout(timerToques);
  }
  timerToques = window.setTimeout(() => {
    contagemToques = 0;
  }, JANELA_TOQUES_MS);

  if (contagemToques === TOQUES_PISTA) {
    elementos.btnMarca.classList.remove('marca-pista');
    void elementos.btnMarca.offsetWidth;
    elementos.btnMarca.classList.add('marca-pista');
    if (timerPista !== null) {
      window.clearTimeout(timerPista);
    }
    timerPista = window.setTimeout(() => {
      elementos.btnMarca.classList.remove('marca-pista');
    }, 650);
  }

  if (contagemToques >= TOQUES_DESBLOQUEIO) {
    contagemToques = 0;
    if (timerToques !== null) {
      window.clearTimeout(timerToques);
      timerToques = null;
    }
    iniciarProvaIdentidade();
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
  elementos.avisoProva.hidden = true;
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
  if (document.body.dataset.tela === 'compartilhar') {
    elementos.opcoesCompartilharDev.hidden = obterModoAtivo() !== 'dev';
    atualizarPreviaCanvas();
  }
}

function definirFormatoDev(formato) {
  estadoApp.formatoDev = normalizarFormatoDev(formato);
  persistirEstado();
  renderizarFio();
}

async function carregarJson(caminho, validador, opcoesFetch = undefined) {
  try {
    const resposta = await window.fetch(caminho, opcoesFetch);
    if (!resposta.ok) {
      return {
        validos: [],
        recusados: [],
        erroGeral: `Erro HTTP ${resposta.status}`,
        erroRede: resposta.status === 503,
      };
    }
    const dados = await resposta.json();
    return { ...validador(dados), erroRede: false };
  } catch {
    return {
      validos: [],
      recusados: [],
      erroGeral: 'Falha ao carregar o arquivo.',
      erroRede: true,
    };
  }
}

function registrarServiceWorker() {
  if ('serviceWorker' in window.navigator) {
    window.navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function atualizarAvisoOffline(resNormal, resDev) {
  const falhaTotal = resNormal.validos.length === 0 && resDev.validos.length === 0;
  const semConexao = window.navigator.onLine === false || (resNormal.erroRede && resDev.erroRede);
  elementos.avisoOfflinePrimeiraVisita.hidden = !(falhaTotal && semConexao);
}

function montarBarraAmbienteTestes(relatorioInicial) {
  if (!ehAmbienteTestes(window.location.hostname) || !elementos.rodape) {
    return;
  }

  const secao = document.createElement('section');
  secao.id = 'barra-ambiente-testes';
  secao.className = 'barra-testes';
  secao.setAttribute('aria-label', 'Barra de status do ambiente de testes');

  const cabecalho = document.createElement('div');
  cabecalho.className = 'barra-testes-cabecalho';

  const spanResumo = document.createElement('span');
  spanResumo.className = 'barra-testes-resumo';

  const grupoAcoes = document.createElement('div');
  grupoAcoes.className = 'barra-testes-acoes';

  const btnRodar = document.createElement('button');
  btnRodar.type = 'button';
  btnRodar.id = 'btn-rodar-validador';
  btnRodar.className = 'btn-validador';
  btnRodar.setAttribute('aria-expanded', 'false');

  const iconePlay = document.createElement('span');
  iconePlay.className = 'material-symbols-outlined icone-sm';
  iconePlay.setAttribute('aria-hidden', 'true');
  iconePlay.textContent = 'play_arrow';

  const textoPlay = document.createElement('span');
  textoPlay.textContent = 'Rodar validador';
  btnRodar.append(iconePlay, textoPlay);

  const btnRecolher = document.createElement('button');
  btnRecolher.type = 'button';
  btnRecolher.className = 'btn-validador';
  btnRecolher.hidden = true;
  btnRecolher.textContent = 'Recolher';

  grupoAcoes.append(btnRodar, btnRecolher);
  cabecalho.append(spanResumo, grupoAcoes);

  const painelRelatorio = document.createElement('div');
  painelRelatorio.id = 'relatorio-validacao';
  painelRelatorio.className = 'relatorio-validacao';
  painelRelatorio.hidden = true;

  secao.append(cabecalho, painelRelatorio);
  elementos.rodape.append(secao);

  const renderizarRelatorio = (relatorio, expandir = false) => {
    spanResumo.textContent = relatorio.resumoTexto;
    painelRelatorio.textContent = '';

    if (relatorio.tudoValido) {
      const ok = document.createElement('div');
      ok.className = 'relatorio-ok';
      const icone = document.createElement('span');
      icone.className = 'material-symbols-outlined icone-sm';
      icone.setAttribute('aria-hidden', 'true');
      icone.textContent = 'check_circle';
      const txt = document.createElement('span');
      txt.textContent = `Acervo 100% válido (${relatorio.totalValidos} itens verificados, 0 recusas).`;
      ok.append(icone, txt);
      painelRelatorio.append(ok);
    } else {
      const lista = document.createElement('ul');
      lista.className = 'relatorio-lista';
      relatorio.recusas.forEach((recusa) => {
        const li = document.createElement('li');
        li.className = 'relatorio-item';
        const ref =
          recusa.id !== null
            ? `${recusa.origem} (id: ${recusa.id}, pos: ${recusa.indice})`
            : recusa.indice !== null
              ? `${recusa.origem} (pos: ${recusa.indice})`
              : recusa.origem;
        li.textContent = `${ref}: ${recusa.motivos.join(' ')}`;
        lista.append(li);
      });
      painelRelatorio.append(lista);
    }

    if (expandir) {
      painelRelatorio.hidden = false;
      btnRecolher.hidden = false;
      btnRodar.setAttribute('aria-expanded', 'true');
    }
  };

  renderizarRelatorio(relatorioInicial, false);

  btnRecolher.addEventListener('click', () => {
    painelRelatorio.hidden = true;
    btnRecolher.hidden = true;
    btnRodar.setAttribute('aria-expanded', 'false');
  });

  btnRodar.addEventListener('click', async () => {
    const [n, d, q] = await Promise.all([
      carregarJson('./data/frases-normal.json', validarFrases, { cache: 'no-store' }),
      carregarJson('./data/frases-dev.json', validarFrases, { cache: 'no-store' }),
      carregarJson('./data/desafios.json', validarDesafios, { cache: 'no-store' }),
    ]);

    const relatorio = gerarRelatorioValidacao({ normal: n, dev: d, desafios: q });
    renderizarRelatorio(relatorio, true);

    if (relatorio.tudoValido) {
      console.info('[Fio do Dia] Validação do acervo concluída: 0 recusas.', relatorio);
    } else {
      console.warn('[Fio do Dia] Validação encontrou itens recusados:', relatorio.recusas);
    }
  });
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
  estadoApp.sequencia = registrarVisitaDiaria(estadoApp.sequencia);

  if (!estadoApp.devDesbloqueado) {
    estadoApp.modoAtual = 'normal';
  }

  if (!carregado.armazenamentoDisponivel) {
    elementos.avisoArmazenamento.hidden = false;
  }

  registrarServiceWorker();
  aplicarTemaEMarca();
  iniciarAbertura();

  const carregarTudo = async (opcoesFetch = undefined) => {
    const [resNormal, resDev, resDesafios] = await Promise.all([
      carregarJson('./data/frases-normal.json', validarFrases, opcoesFetch),
      carregarJson('./data/frases-dev.json', validarFrases, opcoesFetch),
      carregarJson('./data/desafios.json', validarDesafios, opcoesFetch),
    ]);

    configurarAcervo('normal', resNormal);
    configurarAcervo('dev', resDev);
    desafiosValidos = resDesafios.validos;
    atualizarAvisoOffline(resNormal, resDev);
    persistirEstado();
    renderizarFio();

    return { resNormal, resDev, resDesafios };
  };

  const { resNormal, resDev, resDesafios } = await carregarTudo();
  montarBarraAmbienteTestes(
    gerarRelatorioValidacao({ normal: resNormal, dev: resDev, desafios: resDesafios })
  );

  elementos.btnTentarReconectar.addEventListener('click', async () => {
    const res = await carregarTudo({ cache: 'no-store' });
    if (res.resNormal.validos.length > 0 || res.resDev.validos.length > 0) {
      mostrarToast('Conexão restabelecida! Acervo carregado com sucesso.');
    } else {
      mostrarToast('Ainda sem conexão. Tente novamente quando estiver online.', true);
    }
  });

  elementos.btnMarca.addEventListener('click', aoTocarMarca);
  elementos.btnFavoritar.addEventListener('click', aoClicarFavoritar);
  elementos.btnCompartilhar.addEventListener('click', abrirTelaCompartilhar);
  elementos.btnVerFavoritas.addEventListener('click', abrirTelaCompartilhar);
  elementos.btnVoltarCompartilhar.addEventListener('click', fecharTelaCompartilhar);
  elementos.btnCompartilharTexto.addEventListener('click', () =>
    executarCompartilhamentoTexto('texto', elementos.btnCompartilharTexto)
  );
  elementos.btnCompartilharImagem.addEventListener('click', () =>
    executarCompartilhamentoImagem(elementos.btnCompartilharImagem)
  );
  elementos.btnCompartilharComentario.addEventListener('click', () =>
    executarCompartilhamentoTexto('comentario', elementos.btnCompartilharComentario)
  );
  elementos.btnCompartilharCommit.addEventListener('click', () =>
    executarCompartilhamentoTexto('commit', elementos.btnCompartilharCommit)
  );
  elementos.btnProximoFio.addEventListener('click', aoClicarProximoFio);
  elementos.btnNovoCiclo.addEventListener('click', aoClicarNovoCiclo);
  elementos.btnAlternarModo.addEventListener('click', alternarModo);
  elementos.btnFormatoCommit.addEventListener('click', () => definirFormatoDev('commit'));
  elementos.btnFormatoComentario.addEventListener('click', () => definirFormatoDev('comentario'));
  elementos.btnVoltarProva.addEventListener('click', fecharProvaVoltarLeitura);
  elementos.btnProximoDesafio.addEventListener('click', aoClicarProximoDesafio);
  elementos.btnEntrarDev.addEventListener('click', fecharProvaVoltarLeitura);
  elementos.btnVoltarNormalPosReprovacao.addEventListener('click', fecharProvaVoltarLeitura);
  document.addEventListener('keydown', aoPressionarTeclaGlobal);
}

iniciar();
