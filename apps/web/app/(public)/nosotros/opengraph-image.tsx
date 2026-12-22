import { ImageResponse } from "next/og";
import { OpenGraphCard } from "@/components/OpenGraphCard";

export const runtime = "edge";

export default async function Image() {
  return new ImageResponse(
    <OpenGraphCard
      title="BOOZ — Nuestra historia"
      subtitle="Diseñado en Arauca, Colombia. Pocos modelos, elegidos uno por uno."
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
