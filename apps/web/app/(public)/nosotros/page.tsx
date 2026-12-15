import type { Metadata } from "next";
import Link from "next/link";
import { obtenerConfiguracionSegura } from "@/lib/api";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "La historia y la forma de trabajar de BOOZ, calzado masculino de Arauca.",
};

export default async function NosotrosPage() {
  const configuracion = await obtenerConfiguracionSegura();
  const nombreTienda = configuracion?.name ?? "BOOZ";
  const ciudad = configuracion?.city ?? "Arauca, Colombia";

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
      <p className="font-display text-sm text-[var(--terracota)]">Nosotros</p>
      <h1 className="titulo-display mt-3 font-display leading-[1.05] tracking-tight text-[var(--text)]">
        {nombreTienda}, calzado con carácter desde {ciudad}
      </h1>
      <span aria-hidden className="mt-6 block h-px w-6 bg-[var(--laton)]" />

      <div className="prosa mt-10 max-w-2xl space-y-5 text-base leading-relaxed text-[var(--text-muted)]">
        <p>
          {nombreTienda} nació con una idea sencilla: un hombre bien calzado camina distinto.
          Elegimos cada modelo pensando en la comodidad, la durabilidad y la presencia que un buen
          par de zapatos aporta.
        </p>
        <p>
          Desde {ciudad} trabajamos con pieles de calidad y proveedores de confianza. Cada par pasa
          por una revisión antes de llegar a tus manos, porque los detalles son los que separan un
          zapato bonito de uno que quieres usar todos los días.
        </p>
        <p>
          {configuracion?.slogan ??
            "La elegancia no está reñida con la comodidad: está en los detalles."}
        </p>
      </div>

      {/* Tres ideas, jerarquía despareja: la primera ocupa más ancho */}
      <Reveal className="mt-14 grid gap-x-10 gap-y-8 border-t-[var(--text)]/10 pt-10 sm:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl text-[var(--text)]">Selección cuidada</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Pocos modelos, bien elegidos. Preferimos calidad sobre cantidad.
          </p>
        </div>
        <div>
          <p className="font-display text-2xl text-[var(--text)]">Atención cercana</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Te atendemos por WhatsApp para ayudarte con tallas y disponibilidad.
          </p>
        </div>
        <div>
          <p className="font-display text-2xl text-[var(--text)]">Compromiso</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Cambios sencillos y garantía en cada compra.
          </p>
        </div>
      </Reveal>

      <div className="mt-14">
        <Link
          href="/catalogo"
          className="inline-block rounded-full bg-[var(--terracota)] px-7 py-3.5 text-sm font-medium text-[var(--bg)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] hover:bg-[var(--terracota)]/90 active:scale-[0.98]"
        >
          Ver el catálogo
        </Link>
      </div>
    </div>
  );
}
