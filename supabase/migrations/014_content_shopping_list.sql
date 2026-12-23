-- =============================================
-- Migration 014: lista de compras por e-book
-- Cada e-book pode ter a sua própria lista (jsonb):
-- { "sections": [ { "id", "title", "items": [ { "id", "category", "item", "substitution"? } ] } ] }
-- Editável no admin (Conteúdos → Editar) e exibida em /assistir/[id]/compras.
-- =============================================

alter table contents add column if not exists shopping_list jsonb;
