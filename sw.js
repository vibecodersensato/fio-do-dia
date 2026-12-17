const CACHE_VERSAO = 'fio-do-dia-v1';

const ARQUIVOS_PRECACHE = [
  './',
  './index.html',
  './css/tokens.css',
  './css/base.css',
  './css/tema-dev.css',
  './css/engajamento.css',
  './js/app.js',
  './js/validador.js',
  './js/baralho.js',
  './js/saudacao.js',
  './js/estado.js',
  './js/prova.js',
  './js/formato-dev.js',
  './js/sequencia.js',
  './js/favoritas.js',
  './js/atalhos.js',
  './js/compartilhar.js',
  './js/ambiente-testes.js',
  './data/frases-normal.json',
  './data/frases-dev.json',
  './data/desafios.json',
  './assets/logo.png',
  './assets/favicon.png',
  './assets/images/logo-3d.png',
  './assets/fonts/fontes.css',
  './assets/fonts/crimson-pro/fontes.css',
  './assets/fonts/crimson-pro/crimson-pro-600-latin.woff2',
  './assets/fonts/crimson-pro/crimson-pro-600-latin-ext.woff2',
  './assets/fonts/lato/fontes.css',
  './assets/fonts/lato/lato-400-latin.woff2',
  './assets/fonts/lato/lato-400-latin-ext.woff2',
  './assets/fonts/lato/lato-700-latin.woff2',
  './assets/fonts/lato/lato-700-latin-ext.woff2',
  './assets/fonts/source-code-pro/fontes.css',
  './assets/fonts/source-code-pro/source-code-pro-variavel-latin.woff2',
  './assets/fonts/source-code-pro/source-code-pro-variavel-latin-ext.woff2',
  './assets/fonts/material-symbols-outlined/fontes.css',
  './assets/fonts/material-symbols-outlined/material-symbols-outlined-variavel.woff2',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE_VERSAO)
      .then((cache) => cache.addAll(ARQUIVOS_PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((chaves) =>
        Promise.all(
          chaves
            .filter((chave) => chave !== CACHE_VERSAO)
            .map((chave) => caches.delete(chave))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;

  if (request.method !== 'GET') return;
  if (request.cache === 'no-store') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    caches.match(request).then((respostaCache) => {
      if (respostaCache) {
        return respostaCache;
      }

      return fetch(request)
        .then((respostaRede) => {
          if (respostaRede && respostaRede.status === 200 && respostaRede.type === 'basic') {
            const copia = respostaRede.clone();
            caches.open(CACHE_VERSAO).then((cache) => cache.put(request, copia));
          }
          return respostaRede;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
