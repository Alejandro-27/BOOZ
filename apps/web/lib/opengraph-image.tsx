import { ImageResponse } from "next/og";
import { OpenGraphCard } from "@/components/OpenGraphCard";

/**
 * Genera una imagen Open Graph con Satori (JSX → imagen vía next/og).
 * Formato: JPG, dimensiones 1200x630 (proporción 1.91:1, estándar de Meta).
 * WhatsApp/Facebook no leen WebP ni AVIF, por eso se usa JPG.
 */
export function generateOpenGraphImage({
  title,
  subtitle = "BOOZ — Calzado masculino de vestir, hecho con carácter",
}: {
  title: string;
  subtitle?: string;
}) {
  return new ImageResponse(
    <OpenGraphCard title={title} subtitle={subtitle} />,
    {
      width: 1200,
      height: 630,
      headers: {
        "Content-Type": "image/jpeg",
      },
    }
  );
}
