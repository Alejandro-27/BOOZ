"use client";

import Image from "next/image";
import Link from "next/link";
import { ZoomIn, ZoomOut } from "lucide-react";
import { useState, type MouseEvent, type UIEvent } from "react";
import type { ProductoConCategoria } from "@/lib/api";
import { cn, formatearPrecio } from "@/lib/utils";
import { useInView } from "@/hooks/useInView";

interface Props {
  producto: ProductoConCategoria;
  prioritaria?: boolean;
}

const claseBadge =
  "rounded-full border-[var(--bg-elevated)]/50 bg-[var(--bg-elevated)]/70 px-2.5 py-1 text-xs font-semibold backdrop-blur-md";

/** Tarjeta del catálogo: swipe nativo entre fotos y zoom inline, sin lightbox. */
export function ProductCard({ producto, prioritaria = false }: Props) {
  const [zoomActivo, setZoomActivo] = useState(false);
  const [origen, setOrigen] = useState("50% 50%");
  const [imagenActiva, setImagenActiva] = useState(0);

  const imagenes = producto.images;
  const agotado = producto.status === "soldout" || producto.stock === 0;
  const descuento =
    producto.sale_price !== null
      ? Math.round((1 - producto.sale_price / producto.price) * 100)
      : null;

  const { ref: cardRef, inView: cardInView } = useInView({
    threshold: 0.1,
    rootMargin: "0px 0px -10% 0px",
  });

  /** El carrusel informa de la foto visible para los dots y el lector de pantalla. */
  const alDeslizar = (evento: UIEvent<HTMLDivElement>) => {
    const indice = Math.round(evento.currentTarget.scrollLeft / evento.currentTarget.clientWidth);
    setImagenActiva(indice);
  };

  /** En desktop el zoom sigue al cursor (patrón Amazon/Nike). */
  const seguirCursor = (evento: MouseEvent<HTMLDivElement>) => {
    const rect = evento.currentTarget.getBoundingClientRect();
    const x = ((evento.clientX - rect.left) / rect.width) * 100;
    const y = ((evento.clientY - rect.top) / rect.height) * 100;
    setOrigen(`${x}% ${y}%`);
  };

  return (
    <article
      ref={cardRef as React.RefObject<HTMLDivElement>}
      className={cn(
        "product-card group overflow-hidden rounded-2xl border-[var(--border)] bg-[var(--bg-card)] shadow-sm transition-all duration-800 ease-out",
        "hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]",
        cardInView ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-[2rem] scale-95",
      )}
    >
      <Link href={`/producto/${producto.slug}`} className="flex h-full flex-col">
        <div
          className={cn(
            "group/media relative aspect-[4/5] shrink-0 overflow-hidden bg-[var(--text)]/5",
            // En modo zoom el touch queda para la lupa, no para scrollear la página.
            zoomActivo && "touch-none",
          )}
          onMouseMove={seguirCursor}
        >
          {imagenes.length > 0 ? (
            <div
              role="region"
              aria-label={`Galería de ${producto.name}, ${imagenes.length} imágenes`}
              aria-roledescription="carrusel"
              onScroll={alDeslizar}
              className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {imagenes.map((imagen, indice) => (
                <div
                  key={`${imagen.url}-${indice}`}
                  className="relative h-full w-full shrink-0 snap-center"
                >
                  <Image
                    src={imagen.url}
                    alt={
                      indice === 0
                        ? imagen.alt || producto.name
                        : `${producto.name} (${indice + 1})`
                    }
                    fill
                    // Solo la primera foto de la primera tarjeta es LCP.
                    loading={prioritaria && indice === 0 ? undefined : "lazy"}
                    priority={prioritaria && indice === 0}
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    style={{ transformOrigin: origen }}
                    className={cn(
                      "object-cover transition-transform duration-300 ease-out",
                      "group-hover/media:scale-150",
                      zoomActivo && "scale-150",
                      agotado && "opacity-60",
                    )}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[var(--text)]/40">
              Sin imagen
            </div>
          )}

          {imagenes.length > 1 && (
            <>
              {/* Degradado sutil para que los dots se lean sobre fotos claras. */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-black/30 to-transparent" />
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
                {imagenes.map((_, indice) => (
                  <span
                    key={indice}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      indice === imagenActiva ? "w-4 bg-white" : "w-1.5 bg-white/50",
                    )}
                  />
                ))}
              </div>
              <span className="sr-only" aria-live="polite">
                Imagen {imagenActiva + 1} de {imagenes.length}
              </span>
            </>
          )}

          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-2">
            {producto.status === "featured" && (
              <span className={cn(claseBadge, "text-[var(--text)]")}>Destacado</span>
            )}
            {agotado && <span className={cn(claseBadge, "text-[var(--text-muted)]")}>Agotado</span>}
            {descuento !== null && !agotado && (
              <span className={cn(claseBadge, "text-[var(--terracota)]")}>-{descuento}%</span>
            )}
          </div>

          {/* Móvil/tablet: sin hover, la lupa fija el zoom. En desktop basta el hover. */}
          {imagenes.length > 0 && (
            <button
              type="button"
              onClick={(evento) => {
                evento.preventDefault();
                evento.stopPropagation();
                setZoomActivo((activo) => !activo);
              }}
              aria-label={zoomActivo ? "Alejar imagen" : "Acercar imagen"}
              aria-pressed={zoomActivo}
              className="absolute bottom-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-[var(--text)]/70 text-[var(--bg)] backdrop-blur-md transition-colors hover:bg-[var(--text)] lg:hidden"
            >
              {zoomActivo ? (
                <ZoomOut className="size-4" aria-hidden />
              ) : (
                <ZoomIn className="size-4" aria-hidden />
              )}
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4">
          {producto.category && (
            <p className="text-[0.6875rem] font-medium text-[var(--terracota)]">{producto.category.name}</p>
          )}
          <h3 className="line-clamp-2 font-display text-lg leading-snug">{producto.name}</h3>
          <div className="mt-auto flex items-baseline gap-2">
            {producto.sale_price !== null ? (
              <>
                <span className="text-base font-semibold tabular-nums text-[var(--terracota)]">
                  {formatearPrecio(producto.sale_price)}
                </span>
                <span className="text-sm tabular-nums text-[var(--text-muted)] line-through">
                  {formatearPrecio(producto.price)}
                </span>
              </>
            ) : (
              <span className="text-base font-semibold tabular-nums text-[var(--terracota)]">
                {formatearPrecio(producto.price)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
