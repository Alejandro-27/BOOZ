import { ImageResponse } from "next/og";
import { OpenGraphCard } from "@/components/OpenGraphCard";

export const runtime = "edge";

export default async function Image() {
  return new ImageResponse(
    <OpenGraphCard
      title="BOOZ — Contáctanos"
      subtitle="Escríbenos por WhatsApp y te ayudamos a encontrar tu talla."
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
