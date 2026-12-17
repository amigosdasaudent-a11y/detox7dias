-- Módulos salvos: guarda quando o conteúdo foi favoritado (ordena a lista /salvos).
alter table favorites add column if not exists created_at timestamptz not null default now();
