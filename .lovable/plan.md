## Mobile First — Site inteiro (foco: legibilidade e hierarquia)

Princípio: começar pelo menor tamanho (375–414px), garantir tipografia confortável, padding/espaçamento generosos sem desperdício, hierarquia clara (eyebrow → título → subtítulo → conteúdo) e blocos empilhados antes de aplicar variantes `sm:`/`md:`/`lg:`.

### Correção de base (crítico)

1. **`src/App.css`** — remover regras herdadas do template Vite que vazam para o site:
   - `#root { max-width: 1280px; padding: 2rem; text-align: center }` está limitando largura e adicionando 32px de padding em todo o site, inclusive em mobile. Limpar o arquivo deixando apenas o necessário (ou esvaziar, já que tudo é controlado pelo Tailwind).

2. **`index.html`** — confirmar `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` (adicionar `viewport-fit=cover` para iPhones com notch).

### Header (`src/components/Header.tsx`)
- Reduzir altura do header em mobile: `h-16` (mobile) → `h-20` (md+).
- Logo wordmark "Vida Nova / Guarus" passa a aparecer já em mobile (remover `hidden sm:block`), com tamanhos menores: `text-base` mobile, `text-lg` sm+.
- Mostrar o ícone de usuário/login também em mobile (hoje fica só no menu hambúrguer), à esquerda do botão hambúrguer.
- Menu mobile: aumentar área de toque (`py-3`), adicionar `divide-y` sutil entre links, fechar ao clicar em qualquer link (já fechado parcialmente — garantir consistência).

### Hero (`src/components/Hero.tsx`)
- Título: `text-3xl` mobile → `text-4xl sm:text-5xl md:text-6xl lg:text-7xl` (hoje começa em `text-4xl`, fica apertado em 375px).
- Versículo eyebrow: em mobile encurtar tracking (`tracking-widest` em vez de `tracking-[0.2em]`), `text-[11px]` mobile, e esconder os `<span>` de divisores horizontais em telas <sm para ganhar respiro.
- Subtítulo: `text-base` mobile → `text-lg md:text-xl`. Reduzir `mb-12` para `mb-8 md:mb-12`.
- CTAs: `w-full` em mobile (full width empilhado) com `px-6 py-5` em vez de `px-8 py-6`; manter `sm:w-auto`.
- Reduzir `min-h-screen` para `min-h-[100svh]` (evita pulo com a barra de URL no iOS) e ajustar padding vertical (`py-24 md:py-0`) para não cortar conteúdo.
- ParticlesBackground: já existe — reduzir densidade ou desativar em `<sm` por performance/legibilidade (manter, mas com `hidden sm:block` se afetar leitura).

### DailyVerse (`src/components/DailyVerse.tsx`)
- Aspas decorativas grandes (`text-6xl`) atrapalham em 375px — esconder em mobile (`hidden md:inline`) ou reduzir para `text-4xl` e reposicionar dentro do container.
- Texto do versículo: `text-xl` mobile → `text-2xl md:text-3xl lg:text-4xl` (hoje começa em `text-2xl`, fica grande demais para versículos longos).
- Padding lateral interno: `px-2 md:px-12` em vez de `px-4 md:px-12`.

### About (`src/components/About.tsx`)
- Reordenar em mobile: imagem primeiro (já é), mas reduzir tamanho da imagem decorativa (`aspect-[4/3]` em mobile → `aspect-square` em lg).
- Decorativos `-bottom-6 -right-6` e `-top-6 -left-6` (32×32 e 24×24) escondidos em mobile (`hidden sm:block`) — eles estouram a viewport de 407px.
- Cards de Missão/Visão/Valores: aumentar gap (`gap-4`) e quebrar título/descrição em duas linhas com `text-base` em mobile.

### Schedule (`src/components/Schedule.tsx`)
- `py-20 md:py-32` → `py-16 md:py-32`.
- `mb-16` → `mb-10 md:mb-16` (header da seção).
- Cards: aumentar padding mobile (`p-6` ok), garantir `text-3xl` no horário (hoje `text-2xl`) para virar destaque visual.
- Badge "Destaque" reposicionada para não cortar em mobile (`-top-2 right-3`).

### Ministries (`src/components/Ministries.tsx`)
- Grid: explicitar `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`.
- Cards: padding `p-6 md:p-8` (hoje `p-8` é demais em mobile).
- Ícone container: `w-12 h-12` mobile → `w-14 h-14 md:` (atualmente fixo em 14×14).

### Gallery (`src/components/Gallery.tsx`)
- Grid mobile já é `grid-cols-2` — manter, mas reduzir gap para `gap-2 sm:gap-4`.
- Título: `text-3xl sm:text-4xl md:text-5xl` (hoje começa em `text-4xl`).
- Lightbox: setas e botão fechar com áreas de toque maiores (`p-3` mobile, posicionar setas mais perto das bordas para não sobrepor a imagem).
- Mostrar título da imagem fixo em mobile (sem hover, já que não há hover em touch): exibir overlay sempre em `<md`.

### PrayerRequest (`src/components/PrayerRequest.tsx`)
- Título: `text-3xl sm:text-4xl md:text-5xl`.
- Subtítulo: `text-base md:text-lg`.
- Privacy badge: permitir quebra (`flex-col sm:flex-row text-center`) para não cortar o texto longo em 375px.
- Pílulas de motivo: já fluem com `flex-wrap` — aumentar `min-h` para 40px (toque) e `text-sm` mobile.
- Botão submit: reduzir `h-14 text-lg` para `h-12 text-base md:h-14 md:text-lg` (hoje muito alto em mobile).
- Card form: padding `p-5 md:p-8` (hoje `p-6 md:p-8`).

### Location (`src/components/Location.tsx`)
- Imagem do mapa: altura `h-64 sm:h-80 lg:h-[400px]` (hoje fixo `h-[400px]` ocupa demais em mobile).
- Card de info: padding `p-6 md:p-8`.
- Citação card: `text-lg md:text-xl` (hoje `text-xl` muito grande).

### Contact (`src/components/Contact.tsx`)
- Form card padding `p-6 md:p-8`.
- Cards de contato: já empilhados; aumentar área de toque do telefone (whatsapp link) com `block py-1`.
- Card "Você é Bem-Vindo": padding `p-6 md:p-8`.

### Footer (`src/components/Footer.tsx`)
- Grid: `grid-cols-1 sm:grid-cols-3` explícito; centralizar conteúdo em mobile (`text-center sm:text-left`) e centralizar o bloco de redes sociais (`justify-center sm:justify-start`).
- Linhas do rodapé (créditos + versão): manter centralizado, garantir `flex-wrap` (já está).

### WhatsAppButton (`src/components/WhatsAppButton.tsx`)
- Verificar tamanho em mobile e safe-area: `bottom-[max(1rem,env(safe-area-inset-bottom))] right-4` para não colidir com barra inferior do iOS.

### SectionDivider (`src/components/SectionDivider.tsx`)
- Reduzir margens verticais em mobile (`my-4 md:my-8`) para evitar excesso de espaço entre seções pequenas.

### Tipografia global (opcional, em `src/index.css`)
- Adicionar `html { -webkit-text-size-adjust: 100% }` para evitar zoom involuntário do Safari em rotação.
- Em `body`, `font-size: 15px` mobile / `16px` md+ — ou manter padrão Tailwind.

### Validação após implementação
1. Rodar build (automático).
2. Capturar screenshots no preview em 375×812, 414×896 e 768×1024 e revisar cada seção.
3. Conferir overflow horizontal (nenhuma seção deve gerar scroll lateral).
4. Conferir áreas de toque ≥40px em todos os botões/links críticos.

### Fora de escopo
- Painel `/admin` (não foi solicitado nesta rodada).
- Páginas `/biblia`, `/palavra-do-dia`, `/auth` (apenas as seções da home, conforme escolha do usuário).
- Mudanças de cores, fontes ou comportamento — só layout/tipografia/espaçamento.
