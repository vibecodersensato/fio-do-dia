<p align="center"><img src="assets/logo.png" alt="Logo do Fio do Dia" width="160"></p>

# Fio do Dia

Pílulas diárias de sabedoria em português, curtas, originais e sem propaganda, para começar o dia sem repetições precoces — com um modo voltado ao público geral e o modo dev (`thread.do.dia`), feito para quem trabalha ou estuda tecnologia.

**Acesse online:** https://vibecodersensato.github.io/fio-do-dia/

## Para quem é

- **Leitor do dia a dia:** acompanha frases curtas e originais sem repetições, salva suas favoritas e mantém sua sequência diária.
- **Dev leitor:** desbloqueia o modo dev (`thread.do.dia`), ri do próprio dia a dia de programação, evolui de nível e compartilha frases com a equipe.
- **Dev contribuidor:** amplia o acervo com novas frases e desafios e valida tudo no ambiente de testes antes de contribuir.

## Funcionalidades

- **Abertura temática pela hora do dia:** saudação adaptada ao período do dia (manhã, tarde, noite e madrugada) com duração de 4 segundos, opção de pular com um toque ou tecla e respeito à preferência de movimento reduzido.
- **Baralho embaralhado sem repetição:** exibe um fio por vez a partir de 365 frases originais, mostrando quantas frases já foram vistas e quantas restam, e retoma exatamente de onde você parou ao reabrir no mesmo dispositivo.
- **Comemoração de fim de ciclo:** celebra a conclusão de todas as frases do baralho e inicia um novo embaralhamento sem repetir imediatamente a última frase vista.
- **Validação resiliente do acervo:** valida automaticamente frases e desafios (campos obrigatórios, identificador único e limite de 200 caracteres), ignorando itens inválidos sem travar e exibindo uma frase de reserva se o acervo inteiro falhar.
- **Modo dev (`thread.do.dia`) com prova de identidade:** acesso discreto por 5 toques na marca (com pista visual no 3º toque) que abre 3 desafios de programação (aprovação com 2 acertos e espera de 1 minuto após reprovação); após desbloqueado, mantém a chave fixa nos dois modos, baralhos independentes, abertura em estilo terminal e alternância entre formato de mensagem de commit e comentário de código.
- **Favoritas em lista única:** marque e remova frases de qualquer modo com indicação de origem e ordenação das mais recentes primeiro.
- **Compartilhamento em texto, imagem e formatos dev:** compartilhe o fio atual como texto, imagem PNG gerada no visual do modo ativo (com prévia ao vivo), comentário de código ou mensagem de commit, com toast e retorno visual imediato e fallbacks claros para cópia ou download.
- **Sequência diária, níveis dev e atalhos:** acompanha seus dias consecutivos preservando a maior sequência, exibe seu nível dev (Estagiário a Tech Lead) e oferece atalhos de teclado (`N` próximo fio, `F` favoritar e `S` compartilhar) no modo dev.
- **Validação no ambiente de testes:** barra de status disponível apenas em servidor local (`localhost` / `127.0.0.1`) para validar os 3 acervos e listar cada item recusado com seu motivo — completamente ausente na versão publicada.
- **Uso offline após a primeira visita:** após o primeiro carregamento com conexão, o Service Worker mantém toda a aplicação e os acervos funcionando normalmente sem internet, exibindo aviso claro com opção de tentar novamente caso falte conexão no primeiro acesso.

## Tecnologias

- HTML5, CSS3 e JavaScript puro (ES Modules)
- `localStorage`, Service Worker (Cache API), JSON estático e Canvas API
- GitHub Pages (hospedagem estática)
- Node.js (`node --test`) para testes automatizados

## Estrutura do projeto

```text
.
├── index.html          # Página principal da aplicação
├── sw.js               # Service Worker para funcionamento offline
├── assets/             # Logo, favicon, fontes locais (woff2) e imagem de abertura
├── css/                # Tokens de tema e estilos responsivos
├── data/               # Acervos em JSON (frases normais, frases dev e desafios)
├── js/                 # Módulos ES puros (validador, baralho, saudação, estado e interface)
└── tests/              # Testes automatizados em node --test
```

## Como rodar

### Pré-requisitos

- Navegador web moderno
- Node.js (v20+ LTS ou superior) para o servidor local, testes e verificação de formatação

### Comandos

| Ação | Comando |
|---|---|
| Rodar em desenvolvimento | `npx serve .` |
| Rodar os testes | `node --test` |
| Verificar formatação | `npx prettier --check .` |

## Versão atual

1.0.0. O histórico completo está em [CHANGELOG.md](CHANGELOG.md).

## Este projeto foi criado com Urdume

<a href="https://github.com/gustavoguanabara/urdume"><picture><source media="(prefers-color-scheme: dark)" srcset="urdume/imgs/urdume-flat-light.png"><img src="urdume/imgs/urdume-flat-dark.png" width="80" align="left" alt="Símbolo do Urdume"></picture></a>

Este projeto foi especificado e construído com o **Urdume**, uma estrutura para criar software conversando com agentes de IA, com a especificação antes do código. O Urdume foi criado pelo professor Gustavo Guanabara, do Curso em Vídeo. [Conheça o Urdume](https://github.com/gustavoguanabara/urdume).

<br clear="left">
