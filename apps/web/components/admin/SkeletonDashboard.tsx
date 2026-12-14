/**
 * Indicadores del panel en carga: 3 KPIs con las mismas dimensiones que las
 * tarjetas reales (p-5, rounded-sm) para evitar saltos de layout.
 */
export function SkeletonDashboard() {
  return (
    <>
      {Array.from({ length: 3 }).map((_, indice) => (
        <div
          key={indice}
          aria-hidden
          className="animate-pulse rounded-sm border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="mt-1 h-2.5 w-24 rounded-full bg-[var(--bg-elevated)]/50" />
            <div className="size-10 rounded-full bg-[var(--bg-elevated)]/50" />
          </div>
          <div className="mt-4 h-9 w-16 rounded-sm bg-[var(--bg-elevated)]/50" />
          <div className="mt-2 h-2.5 w-20 rounded-full bg-[var(--bg-elevated)]/50" />
        </div>
      ))}
    </>
  );
}
