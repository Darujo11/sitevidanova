## Problemas identificados (mobile)

1. **Menu cortado no canto direito**: o botão hambúrguer aparece "comido" pela borda. Causa: o header tem dois ícones lado a lado (login + menu) com `-mr-2` no hambúrguer, e o logo "Vida Nova / Guarus" ocupa muito espaço, empurrando os ícones contra a borda.
2. **Página arrasta para o lado (faixa branca)**: existe overflow horizontal na página. Suspeitos: `scale-105` na imagem do hero, partículas posicionadas com translateX, animações `motion` com `x: -20`, e ausência de `overflow-x: hidden` global.

## O que vou fazer

### 1. Header (`src/components/Header.tsx`)
- Remover o `-mr-2` do botão hambúrguer e dar um padding direito consistente.
- Reduzir levemente o tamanho do bloco do logo no mobile (gap menor, texto `Guarus` opcional em telas muito estreitas) para garantir respiro.
- Garantir `aria-label` e área de toque mínima 44px.

### 2. Overflow horizontal global (`src/index.css`)
- Adicionar no `@layer base`:
  ```css
  html, body { overflow-x: hidden; }
  body { max-width: 100vw; }
  ```
- Isso elimina o "arrasta para o lado" sem afetar scroll vertical.

### 3. Hero (`src/components/Hero.tsx`)
- A `section` já tem `overflow-hidden`; confirmar que o `scale-105` da imagem não está vazando (o pai tem `overflow-hidden`, então ok). Sem mudança a menos que persista.
- Garantir que as partículas (`ParticlesBackground`) estejam dentro de container com `overflow-hidden`.

### 4. Validação
- Abrir preview em viewport 390×844 e 360×800.
- Verificar:
  - Ícones do header totalmente visíveis com folga da borda.
  - Sem scroll horizontal (tentar arrastar).
  - Menu mobile abre normalmente e cobre toda a largura.

## Fora de escopo
- Reorganizar links de navegação ou rever hierarquia visual do header (apenas ajuste de corte/overflow).
- Mudanças de cor, tipografia ou conteúdo.
