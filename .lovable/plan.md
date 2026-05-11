## Plano

Editar `src/components/Footer.tsx` para adicionar abaixo do © atual:

1. Linha "Feito com ♥ por **Fabio Ventura**" — link `https://wa.me/5522999491428` (abre em nova aba), com hover dourado.
2. Linha "v{APP_VERSION}" em texto bem pequeno e discreto.

Detalhes:
- Versão: ler de `package.json` via Vite (`import pkg from "../../package.json"` — Vite suporta JSON import nativamente). Atual: `0.0.0`. Sugiro também atualizar `package.json` para `1.0.0` para algo apresentável (confirmar?).
- Ícone `MessageCircle` ou `Heart` (manter tema). Uso `Heart` preenchido em vermelho/dourado para "amor".

Arquivo editado: `src/components/Footer.tsx` (+ opcional `package.json` versão 1.0.0).
