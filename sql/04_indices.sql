-- =============================================================================
-- 04_indices.sql — Índices de rendimiento para BOOZ
-- Ejecutar manualmente en Supabase → SQL Editor
-- Idempotente: se puede volver a ejecutir sin duplicar objetos.
-- =============================================================================
-- Nota: varios índices ya están creados en sql/01_schema.sql
--   (idx_products_category, idx_products_activos sobre is_active,
--    idx_products_status, GINs de sizes/colors/tags, slug unique).
-- Este archivo agrega los que faltan y corrige nombres de columnas.

-- Extensión para búsqueda difusa por nombre (gin_trgm_ops).
create extension if not exists pg_trgm;

-- Productos por fecha de creación (orden del catálogo: más recientes primero).
create index if not exists idx_products_created
  on public.products (created_at desc);

-- Búsqueda por nombre en el catálogo (operador trigramático).
create index if not exists idx_products_name
  on public.products using gin (name gin_trgm_ops);

-- Categoría para filtrado (ya existe en 01_schema.sql; se deja por claridad).
create index if not exists idx_products_category
  on public.products (category_id);

-- Slug único de producto (ya es unique constraint en 01_schema.sql).
create unique index if not exists idx_products_slug
  on public.products (slug);

-- Productos activos (consulta más común del catálogo público).
-- La columna real es is_active (no active). Índice parcial: más pequeño y rápido.
create index if not exists idx_products_activos
  on public.products (is_active)
  where is_active = true;

-- Categorías activas ordenadas (dashboard y barra de filtros).
create index if not exists idx_categories_activas_orden
  on public.categories (active, display_order);

-- store_config disponible_colors (consulta al cargar el formulario de producto).
create index if not exists idx_store_config_id
  on public.store_config (id);
