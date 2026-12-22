import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetalleProducto } from "@/components/DetalleProducto";
import {
  ErrorApi,
  obtenerConfiguracionSegura,
  obtenerProducto,
  type ProductoConCategoria,
} from "@/lib/api";
import { urlCloudinaryOG } from "@/lib/imagenes";

// ISR: revalida cada 60 segundos. La ficha es la página de mayor conversión;
// así Vercel la sirve estática entre revalidaciones sin golpear Render.
export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const producto = await obtenerProducto(slug);
    const imagen = producto.images[0];
    // WhatsApp descarga esta imagen para la tarjeta: se pide ya optimizada
    // (las subidas nuevas guardan el secure_url original, sin transformar).
    // IMPORTANTE: urlCloudinaryOG ya devuelve una URL absoluta de Cloudinary
    // (https://res.cloudinary.com/...). No concatenar con metadataBase.
    const urlBase = process.env.NEXT_PUBLIC_SITE_URL ?? "https://booz-shoes.vercel.app";
    const imagenOg = imagen
      ? {
          url: urlCloudinaryOG(imagen.url),
          alt: imagen.alt || producto.name,
        }
      : undefined;

    return {
      title: producto.name,
      description: producto.short_description,
      alternates: { canonical: `${urlBase}/producto/${producto.slug}` },
      openGraph: {
        type: "website",
        title: producto.name,
        description: producto.short_description,
        url: `${urlBase}/producto/${producto.slug}`,
        images: imagenOg ? [imagenOg] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: producto.name,
        description: producto.short_description,
        images: imagenOg ? [imagenOg.url] : undefined,
      },
    };
  } catch {
    return { title: "Producto no encontrado" };
  }
}

export default async function ProductoPage({ params }: Props) {
  const { slug } = await params;

  let producto: ProductoConCategoria;
  let configuracion: Awaited<ReturnType<typeof obtenerConfiguracionSegura>> = null;
  try {
    // Producto y configuración son independientes: se consultan en paralelo.
    [producto, configuracion] = await Promise.all([
      obtenerProducto(slug),
      obtenerConfiguracionSegura(),
    ]);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
      <nav aria-label="Ruta de navegación" className="mb-8 text-sm">
        <Link href="/catalogo" className="text-[var(--text-muted)] transition-colors hover:text-[var(--terracota)]">
          Catálogo
        </Link>
        <span className="mx-2 text-[var(--text)]/30">/</span>
        <span className="text-[var(--text-muted)]">{producto.name}</span>
      </nav>

      <DetalleProducto producto={producto} whatsapp={configuracion?.whatsapp ?? ""} />
    </div>
  );
}
