-- ============================================================
-- SEED do conteúdo atual do site
-- Rode UMA VEZ no SQL Editor do Supabase após o supabase-setup.sql
-- ============================================================

-- 1) GALERIA: 5 fotos atuais (servidas de /public/gallery)
INSERT INTO gallery_images (title, alt, image_url, sort_order) VALUES
  ('Culto de Adoração',  'Culto de adoração',  '/gallery/foto-1.jpg', 1),
  ('Momento de Louvor',  'Momento de louvor',  '/gallery/foto-2.jpg', 2),
  ('Nossa Comunidade',   'Nossa comunidade',   '/gallery/foto-3.jpg', 3),
  ('Celebração',         'Celebração',         '/gallery/foto-4.jpg', 4),
  ('Ministério',         'Ministério',         '/gallery/foto-5.jpg', 5)
ON CONFLICT DO NOTHING;

-- 2) CONTEÚDO DO SITE
INSERT INTO site_content (section, data) VALUES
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
  "phone": "(22) 99977-0291",
  "whatsapp": "5522999770291",
  "welcome_title": "Você é Bem-Vindo!",
  "welcome_text": "Não importa quem você é ou de onde vem. Aqui você encontrará uma família pronta para acolher você com amor e cuidado. Venha nos visitar!"
}'::jsonb),

('footer', '{
  "description": "Uma igreja para viver o novo de Deus. Venha fazer parte da nossa família.",
  "facebook_url": "#",
  "instagram_url": "#",
  "youtube_url": "#"
}'::jsonb)

ON CONFLICT (section) DO UPDATE SET data = EXCLUDED.data;
