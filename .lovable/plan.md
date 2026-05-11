# Bíblia completa no site

Vou portar a Bíblia do projeto **Torre de Vigília** para o site da igreja, usando a mesma fonte de dados:
- API pública `https://biblia.autozapx.com/api` (sem autenticação)
- 3 versões: NVI, ACF e ARA
- Cache em `localStorage` (livros e capítulos por 30 dias) — economiza chamadas e funciona offline depois da 1ª leitura

## Escopo (versão enxuta para o site da igreja)

A Bíblia do Torre tem features extras (favoritos, destaques coloridos, notas, busca em todo o texto) que dependem de tabelas no Supabase deles e exigem login. Para o site da igreja vamos com a versão **leitor puro**, sem login:

**Incluído:**
- Lista de livros (Antigo e Novo Testamento, agrupados)
- Busca de livro por nome
- Grade de capítulos
- Leitor de capítulo com numeração de versículos
- Navegação Anterior/Próximo
- Troca de versão (NVI / ACF / ARA) com persistência
- Tema de leitura (Padrão / Sépia / Claro / Noite)
- Botão "Copiar capítulo"
- Deep link via URL (`?livro=jo&cap=3`) — útil para compartilhar

**Não incluído** (poderia entrar depois se quiser):
- Favoritos / destaques / anotações (precisam de auth + tabelas)
- Busca de texto em toda a Bíblia (também usa banco)

## Mudanças no código

1. **Novos arquivos** (portados/adaptados do Torre):
   - `src/lib/bible/api.ts` — cliente HTTP da API
   - `src/lib/bible/chapter-cache.ts` — cache localStorage
   - `src/lib/bible/use-version.ts` — hook de versão (NVI/ACF/ARA)
   - `src/lib/bible/use-reader-theme.ts` — hook de tema do leitor
   - `src/pages/Biblia.tsx` — página `/biblia` (3 visualizações: lista de livros, grade de capítulos, leitor)

2. **Rota nova** em `src/App.tsx`: `/biblia`.

3. **Botão na home**: em `src/components/DailyVerse.tsx`, adicionar abaixo do versículo do dia um botão "Ler a Bíblia completa" levando para `/biblia`.

4. **Header**: adicionar item "Bíblia" no menu de navegação (apontando para `/biblia`).

## Estilo

A página da Bíblia usará o design system atual do site (Playfair para títulos, Inter para corpo, paleta gold/amber/soft blue) — sem os tokens específicos do Torre. Visual coerente com o resto do site.

## Limites a saber

A API pública tem limite de **20 requisições por hora por IP**. Como cada capítulo é cacheado por 30 dias após a 1ª leitura, na prática só impacta na primeira visita de muitos capítulos seguidos. Se isso virar problema no futuro, dá pra mover os JSONs para dentro do projeto (estáticos).
