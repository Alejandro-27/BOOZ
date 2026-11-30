"use client";

import Image from "next/image";
import Link from "next/link";
import { ZoomIn, ZoomOut } from "lucide-react";
import { useState, type MouseEvent } from "react";
import type { ProductoConCategoria } from "@/lib/api";
import { cn, formatearPrecio } from "@/lib/utils";

interface Props {
  producto: ProductoConCategoria;
  prioritaria?: boolean;
}

const claseBadge =
  "rounded-full border border-white/50 bg-white/70 px-2.5 py-1 text-xs font-semibold backdrop-blur-md";

/** Tarjeta del catálogo: swipe nativo entre fotos y zoom inline, sin lightbox. */
export function ProductCard({ producto, prioritaria = false }: Props) {
  const [zoomActivo, setZoomActivo] = useState(false);
  const [origen, setOrigen] = useState("50% 50%");

  const imagenes = producto.images;
  const agotado = producto.status === "soldout" || producto.stock === 0;
  const descuento =
    producto.sale_price !== null
      ? Math.round((1 - producto.sale_price / producto.price) * 100)
      : null;

  /** En desktop el zoom sigue al cursor (patrón Amazon/Nike). */
  const seguirCursor = (evento: MouseEvent<HTMLDivElement>) => {
    const rect = evento.currentTarget.getBoundingClientRect();
    const x = ((evento.clientX - rect.left) / rect.width) * 100;
    const y = ((evento.clientY - rect.top) / rect.height) * 100;
    setOrigen(`${x}% ${y}%`);
  };

  return (
    <article className="product-card reveal-on-scroll group overflow-hidden rounded-2xl border border-stone-200 bg-tarjeta shadow-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]">
      <Link href={`/producto/${producto.slug}`} className="flex h-full flex-col">
        <div
          className={cn(
            "group/media relative aspect-[4/5] shrink-0 overflow-hidden bg-carbon/5",
            // En modo zoom el touch queda para la lupa, no para scrollear la página.
            zoomActivo && "touch-none",
          )}
          onMouseMove={seguirCursor}
        >
          {imagenes.length > 0 ? (
            <div className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
            <div className="flex h-full items-center justify-center text-sm text-carbon/40">
              Sin imagen
            </div>
          )}

          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-2">
            {producto.status === "featured" && (
              <span className={cn(claseBadge, "text-carbon")}>Destacado</span>
            )}
            {agotado && <span className={cn(claseBadge, "text-pizarra")}>Agotado</span>}
            {descuento !== null && !agotado && (
              <span className={cn(claseBadge, "text-terracota")}>-{descuento}%</span>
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
              aria-label={
                zoomActivo
                  ? `Alejar imagen de ${producto.name}`
                  : `Acercar imagen de ${producto.name}`
              }
              aria-pressed={zoomActivo}
              className="absolute bottom-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-carbon/70 text-hueso backdrop-blur-md transition-colors hover:bg-carbon lg:hidden"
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
            <p className="text-[0.6875rem] font-medium text-oxblood">{producto.category.name}</p>
          )}
          <h3 className="line-clamp-2 font-display text-lg leading-snug">{producto.name}</h3>
          <div className="mt-auto flex items-baseline gap-2">
            {producto.sale_price !== null ? (
              <>
                <span className="text-base font-semibold tabular-nums text-terracota">
                  {formatearPrecio(producto.sale_price)}
                </span>
                <span className="text-sm tabular-nums text-pizarra line-through">
                  {formatearPrecio(producto.price)}
                </span>
              </>
            ) : (
              <span className="text-base font-semibold tabular-nums text-terracota">
                {formatearPrecio(producto.price)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
