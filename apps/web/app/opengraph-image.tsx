import { ImageResponse } from "next/og";
import { OpenGraphCard } from "@/components/OpenGraphCard";

export const runtime = "edge";

export default async function Image() {
  return new ImageResponse(
    <OpenGraphCard
      title="BOOZ — Calzado masculino de vestir, hecho con carácter"
      subtitle="Sobrios por fuera. Audaces por dentro. Pocos modelos, ninguno accidental."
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
