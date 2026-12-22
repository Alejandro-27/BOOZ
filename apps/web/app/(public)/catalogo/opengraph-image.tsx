import { ImageResponse } from "next/og";
import { OpenGraphCard } from "@/components/OpenGraphCard";

export const runtime = "edge";

export default async function Image() {
  return new ImageResponse(
    <OpenGraphCard
      title="Catálogo BOOZ — Calzado de vestir para hombre"
      subtitle="Filtra por categoría, talla, color y precio. Encuentra tu próximo par."
    />,
    {
      width: 1200,
      height: 630,
      headers: {
        "Content-Type": "image/jpeg",
      },
    }
  );
}
