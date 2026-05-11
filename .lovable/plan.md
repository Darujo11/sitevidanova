## Plano

### 1. Favicon novo (logo Vida Nova Guarus)
- Copiar `user-uploads://hf_20260509_151454_...png` para `public/favicon.png` e também para `src/assets/logo-vng.png` (para reuso futuro).
- Deletar `public/favicon.ico` (browsers requisitam por padrão e sobrescreveriam).
- No `index.html`, adicionar:
  - `<link rel="icon" type="image/png" href="/favicon.png" />`
  - `<link rel="apple-touch-icon" href="/favicon.png" />`

### 2. Remover referências à Lovable
- **`index.html`**: trocar `og:image` e `twitter:image` de `https://lovable.dev/opengraph-image-p98pqg.png` para `https://vidanovaguarus.com.br/favicon.png` (logo da igreja como imagem social).
- **`README.md`**: reescrever com conteúdo limpo sobre o projeto "Igreja Comunidade Vida Nova Guarus" (instalação local com `npm i` / `npm run dev`, stack Vite+React+TS+Tailwind, sem menções a Lovable).
- **`vite.config.ts` + `package.json`**: manter `lovable-tagger` (é a build pipeline da plataforma — removê-la quebra o preview/dev). Não mexer.

### Arquivos
- Criar: `public/favicon.png`, `src/assets/logo-vng.png`
- Editar: `index.html`, `README.md`
- Deletar: `public/favicon.ico`
