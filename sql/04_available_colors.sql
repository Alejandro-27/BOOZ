-- =============================================================================
-- 04 — Colores personalizados del admin (store_config.available_colors)
-- =============================================================================
-- Los colores agregados desde el formulario de producto se guardan aquí como
-- jsonb: [{"name":"Azul marino","hex":"#1F2A44"}, ...]. Arranca vacío y el
-- frontend usa su lista hardcodeada de COLORES como base.

alter table public.store_config
  add column if not exists available_colors jsonb not null default '[]'::jsonb;
