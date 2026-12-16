# Site Igreja Comunidade Vida Nova Guarus

Site da igreja (Vite + React + TypeScript + Tailwind/shadcn) com painel de administração em `/admin`.
Responda ao usuário em português, em linguagem simples (ele não é desenvolvedor).

## Banco: compartilhado com a Torre de Oração

- O site usa o **mesmo projeto Supabase da Torre de Oração** (`jsecszctqyneehonquia`), app de oração da
  mesma igreja. Repositório da Torre: `github.com/Darujo11/torredeoracao` (clone local em
  `../torredeoracao`), publicado em `sentinela.vidanovaguarus.com.br`.
- O banco tem dados reais de membros da Torre. **Nunca altere** `profiles`, `user_roles`, `has_role()`,
  `handle_new_user()` (trigger em `auth.users`), `set_updated_at()` nem as tabelas da Torre. O trigger da
  Torre cria o perfil e dá o papel `intercessor` a todo cadastro, inclusive os feitos pelo site.
- Tabelas do site: `site_content`, `daily_words`, `gallery_images`, `posts`, `contact_messages`,
  `ministries`, `custom_sections` (+ `bible_highlights`/`bible_favorites`, compartilhadas).
  Buckets: `gallery`, `daily-words`, `posts`, `site`, `ministries`.
- Políticas do site têm nome começando com `site:`. Escrita só para `has_role(uid, 'admin')`.
- Migrations do site ficam em `supabase/migrations/` e são aplicadas pelo MCP do Supabase
  (`.mcp.json`, não versionado). Os `supabase-*.sql` na raiz são do banco antigo (`mnthnshklbowlhshvace`,
  não usado mais); não rode.

## Login (mesmo da Torre)

- Membro: WhatsApp + senha criada por ele. A conta no Supabase é `<dígitos>@torredeoracao.app`
  (algumas contas antigas têm o 55 na frente; o login tenta as duas formas). Ver `src/hooks/useAuth.tsx`.
- "Esqueceu a senha?" chama a edge function `recover-password` da Torre (manda senha nova pelo WhatsApp,
  com limite por número e por IP).
- Admin: "Acesso administrativo" na tela `/auth`, só `admin@torre.local` e `admingeral@torre.local`
  (mesma senha do Admin / Admin Geral da Torre). `jeovashammah@torre.local` também é admin no banco,
  mas não tem como entrar pelo site.

## Painel (o que o admin edita)

- Conteúdo do Site: textos de todas as seções + imagens (fundo do hero, foto do Sobre, mapa).
- Ministérios (`ministries`): lista, ícone, capa, vídeos. Seções da página (`custom_sections`): dobras
  novas na home em 6 formatos, posição e link opcional no menu. Galeria, Palavra do Dia, Postagens,
  Mensagens.
- A pré-visualização do painel renderiza os componentes reais do site com a prop `data`/`items`.

## Publicar na VPS

O site roda no serviço Docker Swarm `vidanovaguarus_web` (nginx servindo `dist/`), atrás do Traefik e da
Cloudflare. Endereço e acesso SSH: guia local `~/1-Projetos/VPS_SUBIR_PASSO_A_PASSO.md` (não versionar o IP:
o repositório é público e o domínio passa pela Cloudflare). Na VPS, `/var/www/vidanovaguarus` é um clone do GitHub. Mexa só neste serviço: a VPS tem
outros ~37 serviços de outros projetos.

```bash
ssh root@<ip-da-vps>
cd /var/www/vidanovaguarus
TAG=$(date +%Y%m%d-%H%M%S)
docker tag vidanovaguarus:latest vidanovaguarus:antes-$TAG   # guarda a versão atual
git pull --ff-only origin main
npm run build                                               # se package.json mudou: npm ci antes
docker build -t vidanovaguarus:$TAG .
# teste isolado: docker run -d --name vng-teste -p 127.0.0.1:18089:80 vidanovaguarus:$TAG, curl, docker rm -f vng-teste
docker tag vidanovaguarus:$TAG vidanovaguarus:latest
docker service update --image vidanovaguarus:$TAG vidanovaguarus_web
curl -kI --resolve vidanovaguarus.com.br:443:127.0.0.1 https://vidanovaguarus.com.br   # 404 nos primeiros segundos é normal
```

Voltar: `docker service update --image vidanovaguarus:antes-<TAG> vidanovaguarus_web`.

## GitHub

Repositório `Darujo11/sitevidanova`. Nesta máquina o git envia como `venturafvx` (colaborador nos dois
repositórios). Na VPS o clone usa a chave `github-vidanovaguarus`.

## Verificação

`npx tsc --noEmit -p tsconfig.app.json`, `npm run build`. O lint tem erros antigos de `any` em telas do
admin; não deixe código novo aumentar a lista.
