# Remover seção "Palavra que Transforma / Últimas Mensagens"

A seção é o componente `MediaSection` (arquivo `src/components/MediaSection.tsx`), incluído em `src/pages/Index.tsx` entre Schedule e Ministries.

## Mudanças

1. Em `src/pages/Index.tsx`: remover o import de `MediaSection` e a tag `<MediaSection />` (junto com o `<SectionDivider />` adjacente para não deixar dois divisores seguidos).
2. Excluir o arquivo `src/components/MediaSection.tsx` (não é usado em outro lugar).

Sem alterações no banco/admin — essa seção era estática.
