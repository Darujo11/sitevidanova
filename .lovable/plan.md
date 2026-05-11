# Plano: Pré-popular Admin + Live Preview do Conteúdo

## Objetivo

1. Trazer para o painel `/admin` o conteúdo que **já aparece** no site (Galeria, Postagens/Eventos e textos das seções), permitindo editar ou remover.
2. Em **Conteúdo do Site**, mostrar uma **pré-visualização ao vivo** ao lado do formulário, refletindo o que está sendo editado em tempo real.

---

## Parte 1 — Seed do conteúdo atual no Supabase

Criar um script SQL único (`supabase-seed-existing.sql`) com os dados hoje hardcoded nos componentes. O usuário roda uma vez no SQL Editor.

**Galeria** (`gallery_images`): 5 fotos atuais (`foto-1.jpg` a `foto-5.jpg`).
- Como são imports locais do Vite, o seed apontará para os arquivos públicos. Vamos copiar `src/assets/gallery/foto-*.jpg` para `public/gallery/` para que tenham URL pública (`/gallery/foto-1.jpg`) e o seed possa referenciá-las. Assim aparecem no admin como editáveis/removíveis.

**Postagens/Eventos** (`posts`): hoje não há posts hardcoded no site, então nada a semear aqui — a tela de admin já lista os posts existentes do banco. (Se quiser, posso criar 2 posts de exemplo.)

**Conteúdo do Site** (`site_content`): inserir as seções com o texto atual:
- `hero`: verse, title, highlight ("Novo de Deus"), subtitle, cta_primary, cta_secondary
- `about`: eyebrow, title, paragraph1, paragraph2, mission, vision, values
- `schedule`: eyebrow, title, subtitle, items (Domingo 19h30 / Quarta 19h30), note
- `ministries`: eyebrow, title, subtitle, items (6 ministérios)
- `location`: eyebrow, title, subtitle, address, maps_url, schedule_text, verse, verse_ref
- `contact`: eyebrow, title, subtitle, address, email, phone, whatsapp, welcome_title, welcome_text
- `footer`: description, copyright

> Os campos do `AdminConteudo` serão expandidos para refletir todos os campos acima (não só os 3-4 atuais).

---

## Parte 2 — Refatorar componentes para ler do Supabase

Os componentes hoje usam strings hardcoded. Vamos transformar em **dinâmicos com fallback**, igual já é feito no `Gallery.tsx` e `DailyVerse.tsx`:

- `Hero.tsx`, `About.tsx`, `Schedule.tsx`, `Ministries.tsx`, `Location.tsx`, `Contact.tsx`, `Footer.tsx`
- Cada um lê sua linha de `site_content` via um hook compartilhado `useSiteContent(section)` (cache simples em memória / React Query opcional).
- Se a seção não existir no banco, mantém o texto atual como fallback (sem quebrar nada).

---

## Parte 3 — Pré-visualização ao vivo em `/admin/conteudo`

Reescrever `AdminConteudo.tsx` em layout **2 colunas**:

```text
+----------------------------+----------------------------+
| Tabs (Hero, Sobre, ...)    |  Preview ao vivo           |
| Formulário com todos       |  Renderiza o componente    |
| os campos da seção         |  real com os dados do      |
| [Salvar]                   |  formulário (state)        |
+----------------------------+----------------------------+
```

- O preview usa o **mesmo componente público** (`Hero`, `About`, etc.) recebendo `data` por prop opcional. Quando vier a prop, ignora o fetch e usa os valores locais — assim o preview reflete instantaneamente o que está no formulário, antes de salvar.
- Wrapper `<div className="scale-50 origin-top-left ...">` para encolher e caber ao lado do formulário, com scroll interno.
- Botão "Salvar" persiste no Supabase; botão "Descartar" recarrega do banco.

---

## Parte 4 — Galeria já vem populada

`AdminGaleria` já lista o que está na tabela `gallery_images`. Após o seed da Parte 1, as 5 fotos atuais aparecem listadas com botões de editar/remover. Nenhuma mudança de código necessária aqui além de garantir que o seed rode.

---

## Detalhes técnicos

- **Arquivos a editar**:
  - `src/components/{Hero,About,Schedule,Ministries,Location,Contact,Footer}.tsx` — aceitar prop `data` opcional + ler de `useSiteContent` quando ausente.
  - `src/hooks/useSiteContent.ts` — novo hook.
  - `src/pages/admin/AdminConteudo.tsx` — reescrita com layout 2 colunas, formulário expandido por seção e preview embutido.
- **Arquivos a criar**:
  - `public/gallery/foto-1.jpg`...`foto-5.jpg` (cópia dos assets para servir via URL pública).
  - `supabase-seed-existing.sql` — INSERTs para `gallery_images` e `site_content`.
- **Sem mudança de schema** — as tabelas `site_content` (data jsonb) e `gallery_images` já existem.

---

## Passos do usuário após implementação

1. Abrir `supabase-seed-existing.sql` e executar no SQL Editor do Supabase.
2. Acessar `/admin/galeria` → as 5 fotos já estão lá, prontas pra trocar/remover.
3. Acessar `/admin/conteudo` → editar qualquer seção e ver o resultado ao vivo na coluna direita.

Quer que eu inclua também 2-3 postagens de exemplo no seed para você ver como ficam listadas?
