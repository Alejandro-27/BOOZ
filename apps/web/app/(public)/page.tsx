import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { obtenerProductos, type ProductoConCategoria } from "@/lib/api";

const BENEFICIOS = [
  // {
  //   titulo: "Envíos a todo el país",
  //   descripcion: "Recibe tu pedido en 3 a 5 días hábiles.",
  // },
  // {
  //   titulo: "Cambios sin costo",
  //   descripcion: "30 días para cambiar tu talla.",
  // },
  // {
  //   titulo: "Garantía de 90 días",
  //   descripcion: "Respaldamos cada par que vendemos.",
  // },
];

// La vitrina se regenera cada 30 s: los cambios del panel se ven pronto sin
// pagar una llamada a la API en cada visita.
export const revalidate = 30;

export default async function InicioPage() {
  let destacados: ProductoConCategoria[] = [];
  try {
    destacados = await obtenerProductos({ estado: "featured" }, 30);
  } catch {
    // Si la API no responde, la home sigue mostrando el hero y el CTA
  }

  const destacado = destacados[0];
  const portada = destacado?.images[0];

  return (
    <>
      {/* Portada: texto a la izquierda, foto de producto en retrato 4/5 */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 sm:pb-24 sm:pt-20">
        <div className="grid items-end gap-10 sm:grid-cols-12 sm:gap-12">
          <div className="sm:col-span-7">
            <p className="font-display text-sm text-[var(--terracota)]">BOOZ</p>
            <h1 className="titulo-display mt-4 font-display leading-[1.02] tracking-tight text-[var(--text)]">
              Calzado masculino de vestir, hecho con carácter
            </h1>
            <span aria-hidden className="mt-6 block h-px w-6 bg-[var(--laton)]" />
            <p className="prosa mt-6 max-w-lg text-lg leading-relaxed text-[var(--text-muted)]">
              El primer detalle que notan y el último que olvidan.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <Link
                href="/catalogo"
                className="rounded-full bg-[var(--terracota)] px-7 py-3.5 text-center text-sm font-medium text-[var(--bg)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] hover:bg-[var(--terracota)]/90 active:scale-[0.98]"
              >
                Ver catálogo
              </Link>
              <Link
                href="/nosotros"
                className="text-sm text-[var(--text)] underline decoration-[var(--laton)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--terracota)]"
              >
                Nuestra historia
              </Link>
            </div>
          </div>

          {portada && destacado && (
            <div className="sm:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--text)]/5">
                <Image
                  src={portada.url}
                  alt={portada.alt || destacado.name}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 640px) 100vw, 40vw"
                  className="object-cover hero-parallax"
                />
              </div>
              <p className="mt-3 font-display text-xs text-[var(--text-muted)]">{destacado.name}</p>
            </div>
          )}
        </div>
      </section>

      {/* Beneficios: una línea, sin tarjetas */}
      <section className="border-y-[var(--text)]/10">
        <Reveal className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-3 sm:gap-12">
          {BENEFICIOS.map(({ titulo, descripcion }, i) => (
            <div key={titulo}>
              <p className="font-display text-xs text-[var(--text-muted)]">0{i + 1}</p>
              <p className="mt-2 font-display text-xl text-[var(--text)]">{titulo}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{descripcion}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Modelos destacados */}
      {destacados.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4 sm:mb-16">
            <div>
              <h2 className="titulo-seccion font-display tracking-tight text-[var(--text)]">
                Modelos destacados
              </h2>
              <span aria-hidden className="mt-4 block h-px w-6 bg-[var(--laton)]" />
            </div>
            <Link
              href="/catalogo"
              className="text-sm text-[var(--terracota)] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              Ver todo el catálogo
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {destacados.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        </section>
      )}

      {/* CTA final */}
      <section className="bg-[var(--text)] py-20 text-[var(--bg)] sm:py-24">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="titulo-seccion font-display tracking-tight">
              ¿Buscas un modelo en especial?
            </h2>
            <p className="mt-2 text-sm text-[var(--bg)]/70">
              Escríbenos por WhatsApp y te ayudamos a encontrar tu talla.
            </p>
          </div>
          <Link
            href="/contacto"
            className="shrink-0 rounded-full bg-[var(--bg)] px-7 py-3.5 text-center text-sm font-medium text-[var(--text)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] hover:bg-[var(--laton)] active:scale-[0.98]"
          >
            Contáctanos
          </Link>
        </div>
      </section>
    </>
  );
}
