/**
 * Tarjeta de producto en carga. Reserva exactamente las dimensiones de
 * ProductCard (imagen 4/5, rounded-2xl, mismo padding) para evitar CLS.
 */
export function SkeletonCard() {
  return (
    <div
      aria-hidden
      className="animate-pulse overflow-hidden rounded-2xl border-[var(--border)] bg-[var(--bg-card)]"
    >
      <div className="aspect-[4/5] bg-[var(--bg-elevated)]/50" />
      <div className="space-y-2 p-4">
        <div className="h-2.5 w-16 rounded-full bg-[var(--bg-elevated)]/50" />
        <div className="h-3 w-full rounded-full bg-[var(--bg-elevated)]/50" />
        <div className="h-3 w-2/3 rounded-full bg-[var(--bg-elevated)]/50" />
        <div className="h-4 w-20 rounded-full bg-[var(--bg-elevated)]/50" />
      </div>
    </div>
  );
}
