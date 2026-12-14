import { SkeletonCard } from "./SkeletonCard";

/** Rejilla de carga del catálogo: reserva el alto del grid real. */
export function SkeletonGrid() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Cargando productos…</span>
      <div aria-hidden className="mb-5 h-4 w-24 animate-pulse rounded-full bg-[var(--border)]/30" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 8 }).map((_, indice) => (
          <SkeletonCard key={indice} />
        ))}
      </div>
    </div>
  );
}
