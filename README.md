# Portfólio de Lucas Figueiredo

[Portfólio bilíngue](https://lulucasdev.com/) em React, Bootstrap 5, Three.js, React Three Fiber e Vite.
Inclui currículo em português e inglês, projetos, temas claro e escuro e um avatar interativo.
O radar de atributos usa SVG e exibe valores fictícios para diversão.

## Desenvolvimento

    npm ci
    npm run dev

## Produção

    npm run build
    npm run preview

O build pré-renderiza a página inicial em português e gera as páginas Sobre,
Contato e Termos de uso, com versões Markdown, sitemap e dados estruturados.
O React ativa o idioma preferido, o tema e o avatar no navegador.

Com a prévia em execução, valide o conteúdo em outro terminal.

    node scripts/check.mjs http://localhost:4173

### Publicação na Hostinger

O comando `npm run build` também cria `portfolio-hostinger.zip` na raiz do projeto.
Em hospedagem com PHP e suporte a regras Apache, extraia esse ZIP diretamente em
`public_html`. A raiz do pacote já contém `index.html`, `.htaccess` e `.well-known/`.
Não use uma seleção manual de arquivos visíveis de `dist/`, pois ela pode omitir
as regras de Markdown, o cabeçalho Link e o cartão MCP.

Se já houver um `.htaccess`, preserve as regras necessárias da hospedagem
e retire qualquer redirecionamento genérico de páginas inexistentes para a home.
As regras usam mod_rewrite, mod_headers e mod_mime ou equivalentes.
Confira se o cache respeita `Vary: Accept` ao alternar HTML e Markdown.

O endpoint `/mcp.php` requer PHP e oferece apenas a consulta pública
`consultar_portfolio`. O Vite Preview simula a negociação de Markdown
e os cabeçalhos, mas não executa PHP. Para validar o servidor completo
após a publicação, execute o comando abaixo.

    node scripts/check.mjs https://lulucasdev.com --mcp

Ao alterar o conteúdo de uma página, atualize seu campo `lastmod` em
`scripts/prerender.js` (início) ou `scripts/footerPages.js` (demais páginas).
Uma recompilação sem mudança de conteúdo deve preservar as datas.

Ajuste os termos em `src/locales/translations.js` e o sinal de uso de conteúdo em
`public/robots.txt` conforme a política do portfólio.

Ao mudar o domínio, atualize a URL canônica e os campos Open Graph em `index.html`,
além do sitemap em `public/robots.txt` e do link do projeto em `src/locales/translations.js`.

Antes de lançar, confira os dois currículos, as traduções, o menu em telas pequenas
e o foco pelo teclado. Teste a prévia de compartilhamento e execute o Lighthouse
também na URL pública para incluir a rede, a compressão e o cache do servidor.

## Estrutura

- `src/component/LanguageSelector.jsx`: dropdown de idiomas com bandeira e nome.
- `src/component/ThemeToggle.jsx` e `src/theme/useTheme.js`: alternância entre temas claro e escuro, com preferência salva.
- `src/locales/translations.js`: textos em português e inglês.
- `src/locales/useLanguage.js`: idioma inicial do navegador e preferência salva.
- `public/flags/brasil.png` e `public/flags/eua.png`: imagens usadas pelo seletor. Caso falhem ao carregar, ele mostra emojis.

## Avatar em Three.js

![Avatar sorrindo no tema claro e com expressão séria no tema escuro](docs/temas-avatar.png)

O tema claro usa um sorriso com sobrancelhas relaxadas. O tema escuro mantém a
[expressão da referência](docs/comparacao-avatar.png). Nos dois temas, os olhos acompanham
o cursor e a cabeça segue o olhar com um leve atraso. Durante a rolagem, o avatar
olha para a coluna de conteúdo.

Ao passar o mouse por um projeto ou focar um dos links do cartão com o teclado,
o avatar olha para o cartão e levanta uma sobrancelha. Perto de completar 20 segundos
sem interação, ele olha para o visitante e inclina a cabeça. Aos 20 segundos, adormece.
Mover o ponteiro, rolar a página, tocar ou usar o teclado o acorda.

O avatar também dorme enquanto o atributo Sono do radar está ativo por mouse,
toque ou teclado. O valor começa em 12 e aumenta um ponto por segundo de sono
até 100. Acordar mantém os pontos até a página ser recarregada. Com movimento
reduzido, os olhos se fecham de imediato e os cinco Z ficam estáticos.
O link de contato do menu, o e-mail e os perfis sociais ativam um sorriso breve.
No tema claro, o sorriso fica mais aberto.

Um clique no avatar alterna a saudação. Com até 600 ms entre cliques, o terceiro
deixa o avatar irritado e ele balança a cabeça. No sexto, ele enche as bochechas
e sopra na direção do clique. O cursor que voa é uma cópia visual e desaparece
se o visitante mover o mouse. Toques, Enter e Espaço também ativam a sequência.

Arrastar o rosto deixa o avatar furioso, vira a cabeça na direção do gesto e faz
a página tremer brevemente. Em telas de toque, a área ao redor do rosto continua
livre para rolagem. Esc interrompe a reação. Com movimento reduzido, os gestos
de clique e arraste mudam apenas a expressão, sem tremor, balanço ou rajada.

Entre as piscadas espontâneas, os olhos ficam abertos por 2,5 a 5,5 segundos.
Cada piscada dura de 400 a 460 ms, com fechamento rápido e abertura mais lenta.
Com a preferência de movimento reduzido ativa, o avatar mantém o acompanhamento
do cursor com os olhos e desativa os gestos, as piscadas e o giro da cabeça em
direção ao cursor.

Ao trocar de tema, o avatar pisca e inclina levemente a cabeça enquanto muda de expressão.
A transição dura 0,68 segundo. Um novo clique inverte o movimento a partir da expressão atual.
Com a opção de reduzir movimento ativa no sistema, a troca é imediata.

[Ver a animação nos dois sentidos](docs/transicao-temas.webp)

O busto usa `public/foto-ia.jpg` como textura. A câmera ortográfica preserva as proporções
da imagem de 460 × 460 pixels. A luz e as sombras da referência fazem parte da textura.
Os giros são curtos porque a foto cobre apenas a frente do personagem. Para trocar de
retrato, ajuste os contornos da malha e as posições dos olhos à nova imagem.

Os arquivos do avatar ficam em `src/component/avatar/`.

- `AvatarStage.jsx` e `AvatarCanvas.jsx` carregam a cena e configuram a câmera.
- `Avatar.jsx` posiciona o busto e compartilha a expressão entre o rosto e os olhos.
- `FaceSkin.jsx` anima o relevo do rosto, as sobrancelhas e o sorriso.
- `geometry.js` gera superfícies e coordenadas de textura a partir de cortes do modelo.
- `sculpt.js` define os contornos e o relevo do rosto, das orelhas, das mechas e da roupa.
- `Eyes.jsx` desenha as pálpebras, as íris e os reflexos sobre duas superfícies curvas. `useEyeTracking.js` suaviza o movimento do olhar.
- `useAvatarControls.js` acompanha o ponteiro, a seção ativa, a rolagem e as interações com os projetos e contatos.
- `useAvatarGestures.js` reconhece cliques consecutivos e arrastes e define a direção do sopro.
- `useAvatarMotion.js` sincroniza a piscada, a expressão e a inclinação da cabeça. Também define a pose de cada seção identificada por `data-avatar-section` em `src/App.jsx`.
