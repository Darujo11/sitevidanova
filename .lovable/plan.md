## Otimização de imagens

**Situação atual:** ~10 MB em imagens (src/assets + public). Ganho esperado: ~85% de redução de peso, sem perda visual perceptível.

| Arquivo | Atual | Ação | Estimado |
|---|---|---|---|
| `src/assets/hero-worship.jpg` (1220×940, 652 KB) | converter p/ WebP q80 | ~120 KB |
| `src/assets/community.jpg` (1220×1494, 804 KB) | redimensionar p/ 1200w + WebP q80 | ~140 KB |
| `src/assets/map-location.jpg` (1220×1383, 586 KB) | redimensionar p/ 1200w + WebP q80 | ~110 KB |
| `src/assets/gallery/foto-1..5.jpg` (~3.4 MB total) | redimensionar p/ 1000w + WebP q80 | ~600 KB total |
| `src/assets/logo-vng.png` (1024×1024, 1.5 MB) | resize 512×512 + WebP q90 (transparente) | ~80 KB |
| `public/favicon.png` (1024×1024, 1.5 MB) | resize 256×256 PNG otimizado | ~30 KB |
| `public/gallery/foto-*.jpg` (3.4 MB) | **remover** — duplicatas não referenciadas no código | -3.4 MB |

### Passos
1. Usar `imagemagick` (`magick convert -resize -quality 80`) e `cwebp` para gerar WebP. Manter o mesmo nome base, trocando extensão para `.webp` (logo e fotos da galeria/hero/community/map/location).
2. Atualizar imports nos componentes que usam essas imagens (`Hero.tsx`, `About.tsx`, `Location.tsx`, `Gallery.tsx`) para apontarem para os novos `.webp`.
3. Para `favicon.png` (precisa ser PNG para compatibilidade) apenas redimensionar e otimizar com `pngquant`/`oxipng`.
4. Remover arquivos originais grandes substituídos e o diretório `public/gallery/` não utilizado.
5. Manter `loading="lazy"` (já existe em `Gallery.tsx`) e adicionar `loading="lazy" decoding="async"` nas demais imagens não-hero (`community.jpg`, `map-location.jpg`).
6. Garantir que o hero permaneça com prioridade alta (sem `loading="lazy"`, adicionar `fetchPriority="high"`).

### Validação
- Reabrir a home e a `/admin` no preview mobile e desktop, conferir que todas as imagens carregam sem quebra.
- Conferir tamanho final via `du -sh src/assets public`.

### Fora de escopo
- Imagens dinâmicas vindas do Supabase Storage (galeria editada via admin) — essas são responsabilidade do upload; não alteramos aqui.
