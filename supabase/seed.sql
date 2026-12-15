-- ============================================================
-- Conteúdo inicial do site (rodar depois da migration)
-- A galeria não é semeada de propósito: sem linhas no banco, o site
-- mostra as 5 fotos de src/assets/gallery. Envie fotos novas pelo admin.
-- ============================================================

insert into public.site_content (section, data) values
('hero', '{
  "verse": "\"Eis que faço novas todas as coisas\" — Apocalipse 21:5",
  "title": "Uma Igreja para Viver o",
  "highlight": "Novo de Deus",
  "subtitle": "Seja bem-vindo à Comunidade Vida Nova Guarus. Um lugar de fé, acolhimento e transformação onde você é família.",
  "cta_primary": "Venha nos Visitar",
  "cta_secondary": "Ver Programação"
}'::jsonb),

('about', '{
  "eyebrow": "Sobre Nós",
  "title": "Comunidade Vida Nova Guarus",
  "paragraph1": "Somos uma família de fé, unidos pelo amor de Cristo. Nossa igreja nasceu do desejo de criar um espaço acolhedor onde todos possam experimentar o poder transformador do evangelho.",
  "paragraph2": "Aqui, você encontrará um lugar para adorar, crescer na fé e servir ao próximo. Acreditamos que cada pessoa tem um propósito único em Deus, e nossa missão é ajudá-lo a descobrir e viver esse chamado.",
  "mission_title": "Missão",
  "mission_text": "Levar o amor de Cristo a toda pessoa, edificando vidas através da Palavra de Deus e do serviço ao próximo.",
  "vision_title": "Visão",
  "vision_text": "Ser uma igreja que transforma vidas e comunidades através do evangelho de Jesus Cristo.",
  "values_title": "Valores",
  "values_text": "Amor, Fé, Comunhão, Serviço, Integridade e Compromisso com a Palavra de Deus."
}'::jsonb),

('schedule', '{
  "eyebrow": "Programação",
  "title": "Nossos Cultos",
  "subtitle": "Venha adorar conosco! Temos programação para toda a família durante a semana.",
  "item1_day": "Domingo",
  "item1_time": "19h30",
  "item1_title": "Culto de Celebração",
  "item1_desc": "Nosso culto principal com louvor, palavra e comunhão.",
  "item2_day": "Quarta-feira",
  "item2_time": "19h30",
  "item2_title": "Estudo Bíblico",
  "item2_desc": "Aprofundamento na Palavra de Deus e momento de oração.",
  "note": "* Os horários podem sofrer alterações em datas especiais. Acompanhe nossas redes sociais."
}'::jsonb),

('ministries', '{
  "eyebrow": "Ministérios",
  "title": "Sirva com Seus Dons",
  "subtitle": "Cada membro tem um papel especial em nossa comunidade. Descubra onde você pode servir e fazer a diferença.",
  "m1_title": "Ministério Infantil",
  "m1_desc": "Cuidando e ensinando nossas crianças no caminho do Senhor com amor e dedicação.",
  "m2_title": "Ministério de Jovens",
  "m2_desc": "Edificando a juventude através de encontros, estudos bíblicos e comunhão.",
  "m3_title": "Ministério de Louvor",
  "m3_desc": "Conduzindo a igreja em adoração através da música que toca corações.",
  "m4_title": "Ministério de Mulheres",
  "m4_desc": "Fortalecendo as mulheres na fé, no amor e no serviço ao Reino.",
  "m5_title": "Ministério de Homens",
  "m5_desc": "Formando homens de Deus, líderes no lar, na igreja e na sociedade.",
  "m6_title": "Escola Bíblica",
  "m6_desc": "Aprofundamento nas Escrituras para crescimento espiritual de toda a família."
}'::jsonb),

('location', '{
  "eyebrow": "Localização",
  "title": "Venha nos Conhecer",
  "subtitle": "Estamos esperando por você! Nossa igreja está de portas abertas para receber sua família.",
  "address": "Av. Carlos Chebabe, 566 - Guarus, Campos dos Goytacazes - RJ",
  "maps_url": "https://maps.app.goo.gl/FE9ej7S36nPnmv9E7",
  "schedule_text": "Domingos às 19h30",
  "verse": "\"Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.\"",
  "verse_ref": "— Mateus 11:28"
}'::jsonb),

('contact', '{
  "eyebrow": "Contato",
  "title": "Fale Conosco",
  "subtitle": "Estamos felizes em falar com você! Envie sua mensagem, dúvida ou pedido de oração.",
  "address": "Av. Carlos Chebabe, 566 - Guarus",
  "email": "contato@vidanovaguarus.com.br",
  "phone": "(22) 99812-3046",
  "whatsapp": "5522998123046",
  "welcome_title": "Você é Bem-Vindo!",
  "welcome_text": "Não importa quem você é ou de onde vem. Aqui você encontrará uma família pronta para acolher você com amor e cuidado. Venha nos visitar!"
}'::jsonb),

('footer', '{
  "description": "Uma igreja para viver o novo de Deus. Venha fazer parte da nossa família.",
  "facebook_url": "#",
  "instagram_url": "#",
  "youtube_url": "#"
}'::jsonb)
on conflict (section) do nothing;

-- Palavra do Dia: só semeia se a tabela estiver vazia
insert into public.daily_words (title, content, reference, published_at)
select * from (values
  ('João 3:16', 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.', 'João 3:16', now()),
  ('O Senhor é meu pastor', 'O Senhor é o meu pastor, nada me faltará.', 'Salmos 23:1', now() - interval '1 day'),
  ('Tudo posso', 'Tudo posso naquele que me fortalece.', 'Filipenses 4:13', now() - interval '2 days'),
  ('Confia no Senhor', 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.', 'Provérbios 3:5', now() - interval '3 days'),
  ('Pensamentos de paz', 'Porque eu bem sei os pensamentos que tenho a vosso respeito, diz o Senhor; pensamentos de paz e não de mal, para vos dar o fim que esperais.', 'Jeremias 29:11', now() - interval '4 days')
) as v(title, content, reference, published_at)
where not exists (select 1 from public.daily_words);
