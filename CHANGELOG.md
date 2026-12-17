# Histórico de versões

Todas as mudanças relevantes deste projeto são registradas aqui.

## [1.0.0] - 2026-12-17

### Adicionado

- Funcionamento offline completo após a primeira visita via Service Worker com cache versionado e aviso claro com opção de tentar novamente caso falte conexão no primeiro acesso.
- Barra de status de validação exclusiva do ambiente de testes local (`localhost` / `127.0.0.1`), permitindo validar todas as frases e desafios e consultar itens recusados com motivo, totalmente ausente na versão publicada.
- Favoritas em lista única (mais recentes primeiro) com indicação do modo de origem, remoção e estado vazio orientador.
- Tela dedicada de compartilhamento com prévia em Canvas PNG no visual do modo ativo, envio em texto, imagem, comentário de código e mensagem de commit, toast flutuante com retorno visual no botão e fallbacks automáticos.
- Contagem de sequência de dias seguidos pelo relógio local, progressão de níveis no modo dev (Estagiário a Tech Lead) pela maior sequência e atalhos de teclado (`N`, `F`, `S`) exclusivos da leitura no modo dev.
- Modo dev (`thread.do.dia`) independente em visual escuro de terminal, com abertura `[OK]`, baralho próprio de 365 frases sobre tecnologia e persistência local da escolha entre visitas.
- Acesso discreto ao modo dev por 5 toques na marca (com pista visual no 3º toque) e prova de identidade com 3 desafios sorteados, explicação imediata, aprovação com 2 acertos, espera de 1 minuto em caso de reprovação e chave fixa de alternância após desbloqueio.
- Alternância entre exibição de mensagem de commit (`git commit -m`) e comentário de código (`//`) no modo dev, com preferência salva no dispositivo.
- Abertura animada de 4 segundos com saudação conforme a hora local, opção de pular com um toque ou teclado e respeito à preferência de movimento reduzido.
- Leitura diária no modo normal com baralho embaralhado sem repetições, contador de vistas/restantes, persistência local no navegador e comemoração de fim de ciclo sem repetir a última frase.
- Acervos iniciais completos em JSON (365 frases do modo normal, 365 frases do modo dev e 30 desafios) e validador compartilhado com frase de reserva embutida.
- Identidade visual em papel creme e azul-marinho com logo oficial, fontes e ícones locais (`woff2`) e suíte de testes automatizados em `node --test`.

## [0.1.0] - 2026-12-17

Início do projeto.
