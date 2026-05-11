
## CMS Igreja Vida Nova — Conexão manual com Supabase externo

Você vai conectar o projeto Supabase `xuvhkvcmigxnqktgmnui` manualmente. Eu adiciono as chaves no código e te entrego todo o SQL para você rodar no painel do Supabase (SQL Editor). Depois construo o painel admin e integro todas as seções.

---

### Etapa 1 — Configurar cliente Supabase no código

- Instalar `@supabase/supabase-js`
- Criar `src/integrations/supabase/client.ts` com URL e publishable key (no código mesmo, já que é chave pública)
- Criar `src/integrations/supabase/types.ts` com os tipos das tabelas

### Etapa 2 — SQL que VOCÊ vai rodar no Supabase

Vou te entregar 1 bloco SQL completo para colar no **SQL Editor** do Supabase. Ele cria:

**Tabelas:**
- `profiles` — dados do usuário admin (id, email, nome)
- `user_roles` — papéis (`admin`) — separado por segurança
- `daily_words` — palavras do dia (título, conteúdo, imagem, data, publicada)
- `gallery_images` — imagens da galeria (url, título, ordem)
- `site_content` — textos editáveis do site (chave/valor JSON por seção: hero, about, ministries, contact, location, schedule)
- `posts` — postagens/eventos (título, conteúdo, imagem, data, tipo: post/evento)

**Função de segurança:**
- `has_role(user_id, role)` SECURITY DEFINER — evita recursão em RLS

**RLS Policies:**
- Leitura pública em `daily_words`, `gallery_images`, `site_content`, `posts` (apenas publicados)
- Escrita apenas para `admin` em todas as tabelas
- `profiles` e `user_roles` apenas para o próprio usuário e admin

**Storage Buckets:**
- `gallery` (público) — imagens da galeria
- `daily-words` (público) — imagens das palavras do dia
- `posts` (público) — imagens das postagens

**Trigger:**
- Auto-criar `profile` ao registrar usuário em `auth.users`

**Seed inicial:**
- Inserir conteúdo atual do site em `site_content` (textos do Hero, About, etc.)
- Migrar as 5 imagens da galeria atual + os 20 versículos atuais como `daily_words`

### Etapa 3 — Criar usuário admin

Após rodar o SQL, você cria o admin assim:
1. No painel Supabase → **Authentication → Users → Add user** (email + senha)
2. No **SQL Editor**, rodar:
   ```sql
   INSERT INTO user_roles (user_id, role)
   VALUES ('<UUID_DO_USUÁRIO>', 'admin');
   ```

### Etapa 4 — Página pública `/palavra-do-dia`

- Lista todas as palavras publicadas, ordenadas da mais recente para a mais antiga
- Card com imagem, título, trecho, data
- Click abre página `/palavra-do-dia/:id` com conteúdo completo
- Link adicionado no menu do Header

### Etapa 5 — Autenticação admin

- Página `/auth` (login com email/senha)
- Hook `useAuth` com listener `onAuthStateChange`
- Guard de rota: `/admin/*` redireciona para `/auth` se não logado ou não-admin

### Etapa 6 — Painel administrativo `/admin`

Layout com sidebar (shadcn `Sidebar`) e as seções:

1. **Dashboard** — resumo (qtd palavras, posts, imagens)
2. **Palavra do Dia** — listar / criar / editar / publicar / excluir / upload de imagem
3. **Galeria** — listar / fazer upload de novas imagens / reordenar / excluir / editar título
4. **Postagens & Eventos** — CRUD com upload de imagem e tipo (post ou evento)
5. **Conteúdo do Site** — formulários para editar textos de cada seção:
   - Hero (título, subtítulo, CTA)
   - Sobre (título, parágrafos)
   - Ministérios (título, descrição de cada um)
   - Programação (horários)
   - Localização (endereço, mapa)
   - Contato (telefones, e-mail, redes)
   - Footer
6. **Sair**

### Etapa 7 — Tornar todas as seções dinâmicas

Refatorar componentes existentes para ler de `site_content` em vez de strings hardcoded:
- `Hero.tsx`, `About.tsx`, `Ministries.tsx`, `Schedule.tsx`, `Location.tsx`, `Contact.tsx`, `Footer.tsx`, `DailyVerse.tsx`, `Gallery.tsx`

Hook `useSiteContent(section)` com React Query + cache.

---

### Detalhes técnicos

- **Stack adicionada:** `@supabase/supabase-js`, React Query (já existe), React Hook Form + Zod para formulários do admin
- **Upload de imagem:** componente reutilizável que envia para o bucket correto e devolve a URL pública
- **Editor de texto:** `textarea` simples (se quiser rich text com negrito/listas, posso usar Tiptap — diga se quer)
- **Roteamento:** novas rotas em `App.tsx`:
  - `/palavra-do-dia` (pública)
  - `/palavra-do-dia/:id` (pública)
  - `/auth` (pública)
  - `/admin` (protegida) com sub-rotas

### O que você faz manualmente

1. Rodar o SQL que vou te entregar (1 bloco único, copy/paste no SQL Editor)
2. Criar o usuário admin no painel Authentication
3. Rodar o `INSERT INTO user_roles` com o UUID gerado

### O que eu faço

Tudo o resto: cliente Supabase, tipos, páginas, painel admin, refatoração das seções, uploads, autenticação, guards de rota.

---

### Sugestão de execução em fases

Para reduzir risco, sugiro implementar em 2 fases:

- **Fase 1 (este loop):** conexão + auth + Palavra do Dia (página pública + admin) + Galeria admin
- **Fase 2 (próximo loop):** Postagens/Eventos + edição de textos do site

Se preferir tudo de uma vez, também consigo — só vai ser uma resposta longa.
