"use client";

import { useState } from "react";
import type { ProductoConCategoria } from "@/lib/api";
import { URL_SITIO } from "@/lib/constantes";
import { cn, formatearPrecio } from "@/lib/utils";
import { ProductLightbox } from "./ProductLightbox";
import { WhatsAppButton } from "./WhatsAppButton";

interface Props {
  producto: ProductoConCategoria;
  whatsapp: string;
}

export function DetalleProducto({ producto, whatsapp }: Props) {
  const [talla, setTalla] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);

  const agotado = producto.status === "soldout" || producto.stock === 0;
  const descuento =
    producto.sale_price !== null
      ? Math.round((1 - producto.sale_price / producto.price) * 100)
      : null;

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <ProductLightbox imagenes={producto.images} nombre={producto.name} />

      <div className="lg:sticky lg:top-24 lg:self-start">
        {producto.category && (
          <p className="font-display text-sm text-[var(--terracota)]">{producto.category.name}</p>
        )}
        <h1 className="titulo-display mt-3 font-display leading-[1.05] tracking-tight text-[var(--text)]">
          {producto.name}
        </h1>
        <span aria-hidden className="mt-5 block h-px w-6 bg-[var(--laton)]" />

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          {producto.sale_price !== null ? (
            <>
              <span className="text-2xl font-medium text-[var(--text)]">
                {formatearPrecio(producto.sale_price)}
              </span>
              <span className="text-base text-[var(--text-muted)] line-through">
                {formatearPrecio(producto.price)}
              </span>
              {descuento !== null && (
                <span className="rounded-full bg-[var(--terracota)] px-2 py-1 text-[0.625rem] font-semibold text-[var(--bg)]">
                  -{descuento}%
                </span>
              )}
            </>
          ) : (
            <span className="text-2xl font-medium text-[var(--text)]">
              {formatearPrecio(producto.price)}
            </span>
          )}
        </div>

        <p className="mt-6 text-base leading-relaxed text-[var(--text-muted)]">{producto.short_description}</p>

        {producto.sizes.length > 0 && (
          <div className="mt-8">
            <p className="text-sm font-medium text-[var(--text)]">Talla</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {producto.sizes.map((tallaDisponible) => (
                <button
                  key={tallaDisponible}
                  type="button"
                  onClick={() => setTalla(talla === tallaDisponible ? null : tallaDisponible)}
                  aria-pressed={talla === tallaDisponible}
                  className={cn(
                    "min-w-11 rounded-full border px-3 py-2 text-sm transition-all duration-200 active:scale-[0.98]",
                    talla === tallaDisponible
                      ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                      : "border-[var(--text)]/20 hover:border-[var(--text)]",
                  )}
                >
                  {tallaDisponible}
                </button>
              ))}
            </div>
          </div>
        )}

        {producto.colors.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-medium text-[var(--text)]">Color</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {producto.colors.map((colorDisponible) => (
                <button
                  key={colorDisponible.name}
                  type="button"
                  onClick={() =>
                    setColor(color === colorDisponible.name ? null : colorDisponible.name)
                  }
                  aria-pressed={color === colorDisponible.name}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition-all duration-200 active:scale-[0.98]",
                    color === colorDisponible.name
                      ? "border-[var(--text)] bg-[var(--text)]/5"
                      : "border-[var(--text)]/20 hover:border-[var(--text)]",
                  )}
                >
                  <span
                    className="size-4 rounded-full border-[var(--text)]/20"
                    style={{ backgroundColor: colorDisponible.hex }}
                    aria-hidden
                  />
                  {colorDisponible.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <WhatsAppButton
            numero={whatsapp}
            producto={producto.name}
            slug={producto.slug}
            precio={producto.sale_price ?? producto.price}
            talla={talla ?? undefined}
            color={color ?? undefined}
            urlBase={URL_SITIO}
            deshabilitado={agotado}
          />
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Te responderemos por WhatsApp para confirmar disponibilidad y envío.
          </p>
        </div>

        {producto.material && (
          <p className="mt-6 text-sm text-[var(--text-muted)]">
            <span className="font-semibold">Material:</span> {producto.material}
          </p>
        )}

        {producto.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {producto.tags.map((etiqueta) => (
              <span
                key={etiqueta}
                className="border-[var(--text)]/15 px-2 py-1 text-xs text-[var(--text-muted)]"
              >
                {etiqueta}
              </span>
            ))}
          </div>
        )}

        {producto.long_description && (
          <div className="mt-8 border-t-[var(--text)]/10 pt-6">
            <h2 className="font-display text-xl tracking-tight text-[var(--text)]">Detalles</h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--text-muted)]">
              {producto.long_description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
