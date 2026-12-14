/**
 * Carga del detalle de producto. Reserva la imagen 4/5 y la columna de datos
 * (mismo grid lg:grid-cols-2) para que la navegación no salte al llegar el contenido.
 */
export default function CargandoProducto() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:py-14" role="status" aria-live="polite">
      <span className="sr-only">Cargando producto…</span>
      <div aria-hidden className="mb-8 h-4 w-40 animate-pulse rounded-full bg-[var(--bg-elevated)]/50" />
      <div aria-hidden className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-[4/5] animate-pulse rounded-2xl bg-[var(--bg-elevated)]/50" />
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-20 rounded-full bg-[var(--bg-elevated)]/50" />
          <div className="h-10 w-3/4 rounded-sm bg-[var(--bg-elevated)]/50" />
          <div className="h-px w-6 bg-[var(--bg-elevated)]/50" />
          <div className="h-7 w-32 rounded-sm bg-[var(--bg-elevated)]/50" />
          <div className="h-4 w-full rounded-full bg-[var(--bg-elevated)]/50" />
          <div className="h-4 w-2/3 rounded-full bg-[var(--bg-elevated)]/50" />
        </div>
      </div>
    </div>
  );
}
