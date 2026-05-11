## Diagnóstico

O erro `Unable to exchange external code: 4/0A` acontece **depois** que o Google já aceitou o login e redirecionou de volta para o Supabase. Ou seja, o `redirect_uri` no Google Cloud já está OK (senão daria `redirect_uri_mismatch` como antes). O que falha agora é a etapa em que o Supabase troca o código de autorização por tokens junto ao Google.

Isso quase sempre tem 1 de 3 causas:

1. **Client Secret incorreto/desatualizado no Supabase** — o secret colado em Authentication → Providers → Google não bate com o do Client ID atual no Google Cloud (foi rotacionado, copiado com espaço, ou pertence a outro Client ID).
2. **Client ID do Supabase aponta para um OAuth Client diferente** do que está autorizando o login (projetos/credenciais misturados no Google Cloud).
3. **Site URL do Supabase divergente do domínio canônico** — você quer `www.vidanovaguarus.com.br` como oficial, mas o Site URL/Redirect URLs no Supabase ainda estão como `vidanovaguarus.com.br` (sem www) ou vice-versa, fazendo o Supabase montar um `redirect_uri` interno inconsistente com o registrado no Google.

A boa notícia: nenhuma alteração de código é necessária. Tudo se resolve em 2 painéis (Google Cloud + Supabase) e em 1 ajuste fino opcional no app.

---

## Plano de correção

### 1. Google Cloud Console (projeto que hospeda o OAuth Client)

Em **APIs & Services → Credentials → seu OAuth 2.0 Client ID (Web)**:

- **Authorized JavaScript origins** (precisa ter os 3):
  - `https://www.vidanovaguarus.com.br`
  - `https://vidanovaguarus.com.br`
  - `https://xuvhkvcmigxnqktgmnui.supabase.co`

- **Authorized redirect URIs** (obrigatório o do Supabase):
  - `https://xuvhkvcmigxnqktgmnui.supabase.co/auth/v1/callback`
  - (opcional, para preview Lovable) `https://id-preview--f1d6ced7-d8cb-44b0-8958-035357b6248d.lovable.app`

- **OAuth consent screen**: status precisa ser **In production** (ou seu e-mail listado em Test users se ainda estiver "Testing"), e o domínio `vidanovaguarus.com.br` adicionado em **Authorized domains**.

- **Anote** o `Client ID` e gere/copie um **Client Secret** novo (clique em "Reset secret" se houver dúvida sobre o atual). Copie sem espaços antes/depois.

### 2. Supabase Dashboard (projeto `xuvhkvcmigxnqktgmnui`)

**Authentication → Providers → Google:**
- Cole o **Client ID** e o **Client Secret** acabados de confirmar no Google.
- Salve.

**Authentication → URL Configuration:**
- **Site URL**: `https://www.vidanovaguarus.com.br`
- **Redirect URLs** (lista — adicionar todos):
  - `https://www.vidanovaguarus.com.br/**`
  - `https://vidanovaguarus.com.br/**`
  - `https://id-preview--f1d6ced7-d8cb-44b0-8958-035357b6248d.lovable.app/**`
  - `http://localhost:5173/**` (para dev, opcional)

### 3. Ajuste opcional no app (1 linha)

Em `src/hooks/useAuth.tsx` o `redirectTo` é `window.location.origin`. Se o usuário entra por `vidanovaguarus.com.br` (sem www), o callback volta sem www. Como você escolheu **www como canônico**, podemos forçar redirect sempre para `https://www.vidanovaguarus.com.br` em produção, garantindo cookies/sessão consistentes:

```ts
const isProd = window.location.hostname.endsWith("vidanovaguarus.com.br");
const redirectTo = isProd
  ? "https://www.vidanovaguarus.com.br"
  : window.location.origin;
```

(além disso, recomendado um redirect 301 de `vidanovaguarus.com.br` → `www.vidanovaguarus.com.br` no DNS/registrar, mas isso é fora do código).

### 4. Teste

1. Abrir aba anônima em `https://www.vidanovaguarus.com.br/auth`.
2. Clicar em "Continuar com Google".
3. Esperar redirecionar para `/` autenticado, sem `?error=` na URL.

Se ainda aparecer `Unable to exchange external code`, o culpado é 99% o **Client Secret** — refazer o passo 1 (Reset secret) e o passo 2 (colar novo secret no Supabase).

---

## O que esta correção NÃO precisa

- Não muda nenhuma tabela/policy do banco.
- Não cria edge function.
- Não altera UI/visual.
- Único arquivo potencialmente alterado: `src/hooks/useAuth.tsx` (apenas se você quiser o passo 3).
