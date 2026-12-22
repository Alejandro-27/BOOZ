import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { ProveedorAvisos } from "@/components/Toasts";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const DESCRIPCION = "Sobrios por fuera. Audaces por dentro. Pocos modelos, ninguno accidental.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://booz-shoes.vercel.app"),
  title: {
    default: "BOOZ — Calzado masculino de vestir, hecho con carácter",
    template: "%s | BOOZ",
  },
  description: DESCRIPCION,
  keywords: ["calzado masculino", "zapatos de vestir", "BOOZ", "mocasín", "oxford"],
  authors: [{ name: "BOOZ" }],
  creator: "BOOZ",
  publisher: "BOOZ",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "https://booz-shoes.vercel.app",
    siteName: "BOOZ",
    title: "BOOZ — Calzado masculino de vestir, hecho con carácter",
    description: DESCRIPCION,
  },
  twitter: {
    card: "summary_large_image",
    title: "BOOZ — Calzado masculino de vestir",
    description: "Sobrios por fuera. Audaces por dentro.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1C1917",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${playfair.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
      </head>
      <body className="font-sans antialiased">
        <SmoothScroll />
        <ThemeProvider>
          <ProveedorAvisos>
            <Providers>{children}</Providers>
          </ProveedorAvisos>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
